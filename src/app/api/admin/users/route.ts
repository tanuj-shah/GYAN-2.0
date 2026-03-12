/**
 * Admin Users API
 * GET  — list all profiles
 * PATCH — approve or suspend a user (cannot modify admins)
 * DELETE — delete a user (cannot delete admins)
 */

import { NextResponse } from 'next/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, isAdmin: false }
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('user_id', user.id).single()
  return { supabase, user, isAdmin: profile?.role === 'admin' }
}

export async function GET() {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  return NextResponse.json({ success: true, data })
}

export async function PATCH(req: Request) {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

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
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })

  return NextResponse.json({ success: true, message: `User ${action === 'approve' ? 'approved' : 'suspended'}.` })
}

export async function DELETE(req: Request) {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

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
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })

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

  return NextResponse.json({ success: true, message: 'User deleted.' })
}
