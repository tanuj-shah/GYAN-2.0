/**
 * Admin Events API
 * POST — create a new event
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { slugify, isSupabaseStorageUrl, isValidHttpUrl } from '@/lib/utils'
import { auditLog } from '@/lib/audit'
import { rateLimit } from '@/lib/rate-limit'
import { logRouteError } from '@/lib/logger'

async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, isAdmin: false }
  const { data: profile } = await supabase
    .from('profiles').select('role, status').eq('user_id', user.id).single()
  return { supabase, user, isAdmin: profile?.role === 'admin' && profile?.status === 'active' }
}

export async function POST(req: Request) {
  try {
  const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
  if (limited) return limited

  const { supabase, user, isAdmin } = await getAdminUser()
  if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const body = await req.json() as {
    title: string
    description: string
    event_date: string
    posted_date?: string
    location?: string
    image_url?: string
    registration_enabled?: boolean
    registration_url?: string
    registration_deadline?: string
  }

  const { title, description, event_date } = body
  if (!title?.trim() || !description?.trim() || !event_date) {
    return NextResponse.json({ success: false, message: 'Title, description and event_date are required.' }, { status: 400 })
  }

  // Validate field lengths
  if (title.trim().length > 255) {
    return NextResponse.json({ success: false, message: 'Title must be 255 characters or fewer.' }, { status: 400 })
  }
  if (description.trim().length > 5000) {
    return NextResponse.json({ success: false, message: 'Description must be 5000 characters or fewer.' }, { status: 400 })
  }

  // Validate optional image URL to prevent SSRF / open-redirect
  if (body.image_url && !isSupabaseStorageUrl(body.image_url)) {
    return NextResponse.json({ success: false, message: 'Invalid image URL.' }, { status: 400 })
  }

  // Validate registration URL — reject javascript:, data:, and other dangerous schemes
  if (body.registration_url?.trim() && !isValidHttpUrl(body.registration_url.trim())) {
    return NextResponse.json({ success: false, message: 'Invalid registration URL. Only http and https URLs are allowed.' }, { status: 400 })
  }

  const slug = `${slugify(title)}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const event_status = new Date(event_date) < new Date() ? 'past' : 'upcoming'

  const { data, error } = await supabase.from('events').insert({
    title: title.trim(),
    slug,
    description: description.trim(),
    event_date,
    posted_date: body.posted_date ?? new Date().toISOString(),
    location: body.location?.trim() ?? null,
    image_url: body.image_url ?? null,
    registration_enabled: body.registration_enabled ?? false,
    registration_url: body.registration_url?.trim() ?? null,
    registration_deadline: body.registration_deadline ?? null,
    event_status,
  }).select('id, slug').single()

  if (error) {
    console.error('[admin/events] POST:', error.message)
    return NextResponse.json({ success: false, message: 'Failed to create event.' }, { status: 500 })
  }
  await auditLog('event.create', user.id, { event_id: data.id, slug: data.slug, title: title.trim() })
  return NextResponse.json({ success: true, data })
  } catch (err) {
    logRouteError('admin/events POST', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}
