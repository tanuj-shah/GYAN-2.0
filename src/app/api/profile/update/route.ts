/**
 * Profile Update API — GYAN 2.0
 * POST /api/profile/update
 * Updates the authenticated user's profile in Supabase.
 * Photo upload is done client-side; this route receives the resulting URL.
 */

import { createClient } from '@/lib/supabase/server'
import { rateLimit } from '@/lib/rate-limit'
import { NextResponse } from 'next/server'
import { logRouteError } from '@/lib/logger'
import { isSupabaseStorageUrl, isValidHttpUrl, hasAllowedImageExtension } from '@/lib/utils'

export async function POST(request: Request) {
  try {
    // Rate limit: 10 requests per minute per IP
    const limited = await rateLimit(request, { prefix: 'profile-update', limit: 10, window: '1 m' })
    if (limited) return limited

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized.' }, { status: 401 })
    }

    const body = await request.json()
    const { full_name, country, profession, skills, bio, is_public, photo_url, social_links } = body

    if (!full_name?.trim()) {
      return NextResponse.json({ success: false, message: 'Full name is required.' }, { status: 400 })
    }

    if (bio && bio.length > 100) {
      return NextResponse.json({ success: false, message: 'Bio must be 100 characters or less.' }, { status: 400 })
    }

    // Validate optional photo URL to prevent SSRF / open-redirect
    if (photo_url && !isSupabaseStorageUrl(photo_url)) {
      return NextResponse.json({ success: false, message: 'Invalid photo URL.' }, { status: 400 })
    }
    // Validate file type — block SVG (XSS risk), HTML, executables
    if (photo_url && !hasAllowedImageExtension(photo_url)) {
      return NextResponse.json({ success: false, message: 'Only JPG, PNG, and WebP images are allowed.' }, { status: 400 })
    }

    // Validate social link URLs — reject javascript:, data:, and other dangerous schemes
    let sanitizedSocialLinks: Record<string, string | null> = {}
    if (social_links && typeof social_links === 'object') {
      for (const [key, value] of Object.entries(social_links)) {
        if (typeof value === 'string' && value.trim()) {
          if (!isValidHttpUrl(value.trim())) {
            return NextResponse.json({ success: false, message: `Invalid URL for ${key}. Only http and https URLs are allowed.` }, { status: 400 })
          }
          sanitizedSocialLinks[key] = value.trim()
        }
      }
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: full_name.trim(),
        country: country?.trim() || null,
        profession: profession?.trim() || null,
        skills: skills?.trim()
          ? skills.trim().split(',').map((s: string) => s.trim()).filter(Boolean)
          : null,
        bio: bio?.trim() || null,
        is_public: Boolean(is_public),
        photo_url: photo_url || null,
        social_links: sanitizedSocialLinks,
      })
      .eq('user_id', user.id)

    if (error) {
      logRouteError('profile/update', error)
      return NextResponse.json({ success: false, message: 'Failed to update profile.' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Profile updated successfully.' })
  } catch (err) {
    logRouteError('profile/update', err)
    return NextResponse.json({ success: false, message: 'An unexpected error occurred.' }, { status: 500 })
  }
}
