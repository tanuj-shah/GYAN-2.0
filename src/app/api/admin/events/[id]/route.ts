/**
 * Admin Event [id] API
 * PATCH  — update event
 * DELETE — delete event
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseStorageUrl } from '@/lib/utils'

async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, isAdmin: false }
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('user_id', user.id).single()
  return { supabase, user, isAdmin: profile?.role === 'admin' }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const { id } = await params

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

  // Validate optional image URL to prevent SSRF / open-redirect
  if (body.image_url !== undefined && body.image_url && !isSupabaseStorageUrl(body.image_url)) {
    return NextResponse.json({ success: false, message: 'Invalid image URL.' }, { status: 400 })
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
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })

  return NextResponse.json({ success: true, message: 'Event updated.' })
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const { id } = await params

  // Delete gallery images first (in case no FK cascade)
  await supabase.from('gallery_images').delete().eq('event_id', id)

  const { error } = await supabase.from('events').delete().eq('id', id)
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })

  return NextResponse.json({ success: true, message: 'Event deleted.' })
}
