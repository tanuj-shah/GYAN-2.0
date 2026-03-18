/**
 * Admin Blogs API
 * PATCH  — approve or reject a blog post
 * DELETE — delete a blog post
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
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

export async function PATCH(req: Request) {
  try {
    const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
    if (limited) return limited

    const { supabase, user, isAdmin } = await getAdminUser()
    if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

    const body = await req.json() as { blog_id: number; action: 'approve' | 'reject' }
    const { blog_id, action } = body

    if (!blog_id || !action) {
      return NextResponse.json({ success: false, message: 'blog_id and action are required.' }, { status: 400 })
    }

    const newStatus = action === 'approve' ? 'approved' : 'rejected'
    const { error } = await supabase.from('blogs').update({ status: newStatus }).eq('id', blog_id)
    if (error) {
      console.error('[admin/blogs] PATCH:', error.message)
      return NextResponse.json({ success: false, message: 'Failed to update blog.' }, { status: 500 })
    }

    await auditLog(`blog.${action}`, user.id, { blog_id, new_status: newStatus })
    return NextResponse.json({ success: true, message: `Blog ${newStatus}.` })
  } catch (err) {
    logRouteError('admin/blogs PATCH', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
    if (limited) return limited

    const { supabase, user, isAdmin } = await getAdminUser()
    if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

    const body = await req.json() as { blog_id: number }
    if (!body.blog_id) {
      return NextResponse.json({ success: false, message: 'blog_id is required.' }, { status: 400 })
    }

    const { error } = await supabase.from('blogs').delete().eq('id', body.blog_id)
    if (error) {
      console.error('[admin/blogs] DELETE:', error.message)
      return NextResponse.json({ success: false, message: 'Failed to delete blog.' }, { status: 500 })
    }

    await auditLog('blog.delete', user.id, { blog_id: body.blog_id })
    return NextResponse.json({ success: true, message: 'Blog deleted.' })
  } catch (err) {
    logRouteError('admin/blogs DELETE', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}
