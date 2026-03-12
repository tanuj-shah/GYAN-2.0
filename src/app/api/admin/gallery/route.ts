/**
 * Admin Gallery API
 * POST   — add images to an event album
 * DELETE — delete album (all images) or a single image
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

export async function POST(req: Request) {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const body = await req.json() as {
    event_id: number
    images: Array<{ image_url: string; title?: string }>
  }

  const { event_id, images } = body
  if (!event_id || !images?.length) {
    return NextResponse.json({ success: false, message: 'event_id and images are required.' }, { status: 400 })
  }

  // Validate all image URLs to prevent SSRF / open-redirect
  const invalidImage = images.find(img => !isSupabaseStorageUrl(img.image_url))
  if (invalidImage) {
    return NextResponse.json({ success: false, message: 'Invalid image URL.' }, { status: 400 })
  }

  const rows = images.map(img => ({
    event_id,
    image_url: img.image_url,
    title: img.title ?? null,
  }))

  const { error } = await supabase.from('gallery_images').insert(rows)
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })

  return NextResponse.json({ success: true, count: rows.length })
}

export async function DELETE(req: Request) {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const body = await req.json() as
    | { mode: 'album'; event_id: number }
    | { mode: 'image'; image_id: number }

  if (body.mode === 'album') {
    const { error } = await supabase.from('gallery_images').delete().eq('event_id', body.event_id)
    if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
    return NextResponse.json({ success: true, message: 'Album deleted.' })
  }

  if (body.mode === 'image') {
    const { error } = await supabase.from('gallery_images').delete().eq('id', body.image_id)
    if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
    return NextResponse.json({ success: true, message: 'Image deleted.' })
  }

  return NextResponse.json({ success: false, message: 'Invalid mode.' }, { status: 400 })
}
