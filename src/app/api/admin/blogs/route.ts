/**
 * Admin Blogs API
 * PATCH  — approve or reject a blog post
 * DELETE — delete a blog post
 */

import { NextResponse } from 'next/server'
import { getAdminUser } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { auditLog } from '@/lib/audit'
import { rateLimit } from '@/lib/rate-limit'
import { logRouteError } from '@/lib/logger'

const ALLOWED_ACTIONS = ['approve', 'reject'] as const
type BlogAction = typeof ALLOWED_ACTIONS[number]

export async function PATCH(req: Request) {
  try {
    const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
    if (limited) return limited

    const { user, isAdmin } = await getAdminUser()
    if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

    const body = await req.json() as { blog_id: unknown; action: unknown }
    const { blog_id, action } = body

    // Validate blog_id is a positive integer
    if (typeof blog_id !== 'number' || !Number.isInteger(blog_id) || blog_id <= 0) {
      return NextResponse.json({ success: false, message: 'blog_id must be a positive integer.' }, { status: 400 })
    }
    // Validate action is one of the allowed values — prevents arbitrary status writes
    if (!ALLOWED_ACTIONS.includes(action as BlogAction)) {
      return NextResponse.json({ success: false, message: 'action must be "approve" or "reject".' }, { status: 400 })
    }

    const newStatus = (action as BlogAction) === 'approve' ? 'approved' : 'rejected'

    // Use RPC function that sets auth context before updating.
    // This lets the BEFORE UPDATE trigger's is_admin() check pass,
    // because auth.uid() will resolve to the admin's user ID.
    const { data: updated, error } = await getSupabaseAdmin()
      .rpc('admin_update_blog_status', {
        p_blog_id: blog_id,
        p_new_status: newStatus,
        p_admin_uid: user.id,
      })

    if (error) {
      logRouteError('admin/blogs PATCH', error)
      return NextResponse.json({ success: false, message: 'Failed to update blog.' }, { status: 500 })
    }

    // RPC returns empty array when no row matched the blog_id
    if (!updated || (Array.isArray(updated) && updated.length === 0)) {
      return NextResponse.json({ success: false, message: 'Blog not found.' }, { status: 404 })
    }

    await auditLog(`blog.${action as BlogAction}`, user.id, { blog_id, new_status: newStatus })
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

    const { user, isAdmin } = await getAdminUser()
    if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

    const body = await req.json() as { blog_id: unknown }

    // Validate blog_id is a positive integer
    if (typeof body.blog_id !== 'number' || !Number.isInteger(body.blog_id) || body.blog_id <= 0) {
      return NextResponse.json({ success: false, message: 'blog_id must be a positive integer.' }, { status: 400 })
    }

    // Use service-role client — admin identity already verified above
    const { data: deleted, error } = await getSupabaseAdmin()
      .from('blogs')
      .delete()
      .eq('id', body.blog_id)
      .select('id')

    if (error) {
      logRouteError('admin/blogs DELETE', error)
      return NextResponse.json({ success: false, message: 'Failed to delete blog.' }, { status: 500 })
    }

    if (!deleted || deleted.length === 0) {
      return NextResponse.json({ success: false, message: 'Blog not found.' }, { status: 404 })
    }

    await auditLog('blog.delete', user.id, { blog_id: body.blog_id })
    return NextResponse.json({ success: true, message: 'Blog deleted.' })
  } catch (err) {
    logRouteError('admin/blogs DELETE', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}
