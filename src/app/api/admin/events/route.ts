/**
 * Admin Events API
 * POST — create a new event
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { slugify, isSupabaseStorageUrl } from '@/lib/utils'

async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, isAdmin: false }
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('user_id', user.id).single()
  return { supabase, user, isAdmin: profile?.role === 'admin' }
}

export async function POST(req: Request) {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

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

  // Validate optional image URL to prevent SSRF / open-redirect
  if (body.image_url && !isSupabaseStorageUrl(body.image_url)) {
    return NextResponse.json({ success: false, message: 'Invalid image URL.' }, { status: 400 })
  }

  const slug = slugify(title) + '-' + Date.now()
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

  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  return NextResponse.json({ success: true, data })
}
