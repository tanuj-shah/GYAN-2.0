/**
 * Admin Event [id] API
 * PATCH  — update event
 * DELETE — delete event
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseStorageUrl, isValidHttpUrl } from '@/lib/utils'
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

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
  const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
  if (limited) return limited

  const { supabase, user, isAdmin } = await getAdminUser()
  if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const { id } = await params

  // Validate ID is a positive integer
  if (!id || isNaN(Number(id)) || Number(id) < 1 || !Number.isInteger(Number(id))) {
    return NextResponse.json({ success: false, message: 'Invalid event ID.' }, { status: 400 })
  }

  const body = await req.json() as {
    title?: string
    description?: string
    event_date?: string
    posted_date?: string
    location?: string
    image_url?: string
    registration_enabled?: boolean
    registration_url?: string
    registration_deadline?: string
  }

  // Validate field lengths
  if (body.title !== undefined && body.title.trim().length > 255) {
    return NextResponse.json({ success: false, message: 'Title must be 255 characters or fewer.' }, { status: 400 })
  }
  if (body.description !== undefined && body.description.trim().length > 5000) {
    return NextResponse.json({ success: false, message: 'Description must be 5000 characters or fewer.' }, { status: 400 })
  }

  // Validate optional image URL to prevent SSRF / open-redirect
  if (body.image_url !== undefined && body.image_url && !isSupabaseStorageUrl(body.image_url)) {
    return NextResponse.json({ success: false, message: 'Invalid image URL.' }, { status: 400 })
  }

  // Validate registration URL — reject javascript:, data:, and other dangerous schemes
  if (body.registration_url !== undefined && body.registration_url?.trim() && !isValidHttpUrl(body.registration_url.trim())) {
    return NextResponse.json({ success: false, message: 'Invalid registration URL. Only http and https URLs are allowed.' }, { status: 400 })
  }

  const updates: Record<string, unknown> = {}
  if (body.title !== undefined) updates.title = body.title.trim()
  if (body.description !== undefined) updates.description = body.description.trim()
  if (body.event_date !== undefined) {
    updates.event_date = body.event_date
    updates.event_status = new Date(body.event_date) < new Date() ? 'past' : 'upcoming'
  }
  if (body.posted_date !== undefined) updates.posted_date = body.posted_date
  if (body.location !== undefined) updates.location = body.location?.trim() ?? null
  if (body.image_url !== undefined) updates.image_url = body.image_url
  if (body.registration_enabled !== undefined) updates.registration_enabled = body.registration_enabled
  if (body.registration_url !== undefined) updates.registration_url = body.registration_url?.trim() ?? null
  if (body.registration_deadline !== undefined) updates.registration_deadline = body.registration_deadline ?? null

  const { error } = await supabase.from('events').update(updates).eq('id', id)
  if (error) {
    console.error('[admin/events] PATCH:', error.message)
    return NextResponse.json({ success: false, message: 'Failed to update event.' }, { status: 500 })
  }

  await auditLog('event.update', user.id, { event_id: id, fields: Object.keys(updates) })
  return NextResponse.json({ success: true, message: 'Event updated.' })
  } catch (err) {
    logRouteError('admin/events PATCH', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
  const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
  if (limited) return limited

  const { supabase, user, isAdmin } = await getAdminUser()
  if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const { id } = await params

  // Validate ID is a positive integer
  if (!id || isNaN(Number(id)) || Number(id) < 1 || !Number.isInteger(Number(id))) {
    return NextResponse.json({ success: false, message: 'Invalid event ID.' }, { status: 400 })
  }

  // Delete gallery images first (in case no FK cascade)
  await supabase.from('gallery_images').delete().eq('event_id', id)

  const { error } = await supabase.from('events').delete().eq('id', id)
  if (error) {
    console.error('[admin/events] DELETE:', error.message)
    return NextResponse.json({ success: false, message: 'Failed to delete event.' }, { status: 500 })
  }

  await auditLog('event.delete', user.id, { event_id: id })
  return NextResponse.json({ success: true, message: 'Event deleted.' })
  } catch (err) {
    logRouteError('admin/events DELETE', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}
