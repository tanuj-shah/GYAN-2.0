/**
 * Admin Gallery API
 * POST   — add images to an event album
 * DELETE — delete album (all images) or a single image
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseStorageUrl, hasAllowedImageExtension } from '@/lib/utils'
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

    // Validate file types — block SVG (XSS risk), HTML, executables
    const disallowedImage = images.find(img => !hasAllowedImageExtension(img.image_url))
    if (disallowedImage) {
      return NextResponse.json({ success: false, message: 'Only JPG, PNG, and WebP images are allowed.' }, { status: 400 })
    }

    const rows = images.map(img => ({
      event_id,
      image_url: img.image_url,
      title: img.title ?? null,
    }))

    const { error } = await supabase.from('gallery_images').insert(rows)
    if (error) {
      console.error('[admin/gallery] POST:', error.message)
      return NextResponse.json({ success: false, message: 'Failed to add images.' }, { status: 500 })
    }

    await auditLog('gallery.add_images', user.id, { event_id, count: rows.length })
    return NextResponse.json({ success: true, count: rows.length })
  } catch (err) {
    logRouteError('admin/gallery POST', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
    if (limited) return limited

    const { supabase, user, isAdmin } = await getAdminUser()
    if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

    const body = await req.json() as
      | { mode: 'album'; event_id: number }
      | { mode: 'image'; image_id: number }

    if (body.mode === 'album') {
      const { error } = await supabase.from('gallery_images').delete().eq('event_id', body.event_id)
      if (error) {
        console.error('[admin/gallery] DELETE album:', error.message)
        return NextResponse.json({ success: false, message: 'Failed to delete album.' }, { status: 500 })
      }
      await auditLog('gallery.delete_album', user.id, { event_id: body.event_id })
      return NextResponse.json({ success: true, message: 'Album deleted.' })
    }

    if (body.mode === 'image') {
      const { error } = await supabase.from('gallery_images').delete().eq('id', body.image_id)
      if (error) {
        console.error('[admin/gallery] DELETE image:', error.message)
        return NextResponse.json({ success: false, message: 'Failed to delete image.' }, { status: 500 })
      }
      await auditLog('gallery.delete_image', user.id, { image_id: body.image_id })
      return NextResponse.json({ success: true, message: 'Image deleted.' })
    }

    return NextResponse.json({ success: false, message: 'Invalid mode.' }, { status: 400 })
  } catch (err) {
    logRouteError('admin/gallery DELETE', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}
