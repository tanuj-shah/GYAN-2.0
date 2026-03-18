/**
 * Admin Users API
 * GET  — list all profiles
 * PATCH — approve or suspend a user (cannot modify admins)
 * DELETE — delete a user (cannot delete admins)
 */

import { NextResponse } from 'next/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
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

export async function GET(req: Request) {
  try {
    const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
    if (limited) return limited

    const { supabase, isAdmin } = await getAdminUser()
    if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10) || 1)
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '50', 10) || 50))
    const from = (page - 1) * limit
    const to = from + limit - 1

    const { data, error, count } = await supabase
      .from('profiles')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)

    if (error) {
      console.error('[admin/users] GET:', error.message)
      return NextResponse.json({ success: false, message: 'Failed to fetch users.' }, { status: 500 })
    }
    return NextResponse.json({ success: true, data, total: count ?? 0, page, limit })
  } catch (err) {
    logRouteError('admin/users GET', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
    if (limited) return limited

    const { supabase, user, isAdmin } = await getAdminUser()
    if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

    const body = await req.json() as { user_id: string; action: 'approve' | 'suspend' }
    const { user_id, action } = body

    if (!user_id || !action) {
      return NextResponse.json({ success: false, message: 'user_id and action are required.' }, { status: 400 })
    }

    // Guard: cannot modify other admin accounts
    const { data: target } = await supabase.from('profiles').select('role').eq('user_id', user_id).single()
    if (target?.role === 'admin') {
      return NextResponse.json({ success: false, message: 'Cannot modify admin accounts.' }, { status: 403 })
    }

    const newStatus = action === 'approve' ? 'active' : 'suspended'
    const { error } = await supabase.from('profiles').update({ status: newStatus }).eq('user_id', user_id)
    if (error) {
      console.error('[admin/users] PATCH:', error.message)
      return NextResponse.json({ success: false, message: 'Failed to update user.' }, { status: 500 })
    }

    await auditLog(`user.${action}`, user.id, { target_user_id: user_id, new_status: newStatus })
    return NextResponse.json({ success: true, message: `User ${action === 'approve' ? 'approved' : 'suspended'}.` })
  } catch (err) {
    logRouteError('admin/users PATCH', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
    if (limited) return limited

    const { supabase, user, isAdmin } = await getAdminUser()
    if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

    const body = await req.json() as { user_id: string }
    const { user_id } = body

    if (!user_id) {
      return NextResponse.json({ success: false, message: 'user_id is required.' }, { status: 400 })
    }

    // Guard: cannot delete admin accounts
    const { data: target } = await supabase.from('profiles').select('role').eq('user_id', user_id).single()
    if (target?.role === 'admin') {
      return NextResponse.json({ success: false, message: 'Cannot delete admin accounts.' }, { status: 403 })
    }

    // Delete profile row
    const { error } = await supabase.from('profiles').delete().eq('user_id', user_id)
    if (error) {
      console.error('[admin/users] DELETE:', error.message)
      return NextResponse.json({ success: false, message: 'Failed to delete user.' }, { status: 500 })
    }

    // Also delete from auth.users using service-role client
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (serviceRoleKey) {
      const adminClient = createAdminClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        serviceRoleKey
      )
      const { error: authError } = await adminClient.auth.admin.deleteUser(user_id)
      if (authError) {
        console.error('Failed to delete auth user:', authError.message)
        return NextResponse.json({ success: false, message: 'Profile deleted but failed to remove auth account.' }, { status: 500 })
      }
    } else {
      console.warn('SUPABASE_SERVICE_ROLE_KEY not set — auth.users entry was not removed')
    }

    await auditLog('user.delete', user.id, { target_user_id: user_id })
    return NextResponse.json({ success: true, message: 'User deleted.' })
  } catch (err) {
    logRouteError('admin/users DELETE', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}
