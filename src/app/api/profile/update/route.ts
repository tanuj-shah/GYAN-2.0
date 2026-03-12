/**
 * Profile Update API — GYAN 2.0
 * POST /api/profile/update
 * Updates the authenticated user's profile in Supabase.
 * Photo upload is done client-side; this route receives the resulting URL.
 */

import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { isSupabaseStorageUrl } from '@/lib/utils'

export async function POST(request: Request) {
  try {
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

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: full_name.trim(),
        country: country?.trim() || null,
        profession: profession?.trim() || null,
        skills: skills?.trim() || null,
        bio: bio?.trim() || null,
        is_public: Boolean(is_public),
        photo_url: photo_url || null,
        social_links: social_links || {},
      })
      .eq('user_id', user.id)

    if (error) {
      console.error('Profile update error:', error)
      return NextResponse.json({ success: false, message: 'Failed to update profile.' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Profile updated successfully.' })
  } catch (err) {
    console.error('Profile update route error:', err)
    return NextResponse.json({ success: false, message: 'An unexpected error occurred.' }, { status: 500 })
  }
}
