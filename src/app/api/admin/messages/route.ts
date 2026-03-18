/**
 * Admin Messages API
 * PATCH  — mark a contact message as read
 * DELETE — delete a contact message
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

    const body = await req.json() as { message_id: number }
    if (!body.message_id) {
      return NextResponse.json({ success: false, message: 'message_id is required.' }, { status: 400 })
    }

    const { error } = await supabase
      .from('contact_messages')
      .update({ status: 'read' })
      .eq('id', body.message_id)

    if (error) {
      console.error('[admin/messages] PATCH:', error.message)
      return NextResponse.json({ success: false, message: 'Failed to update message.' }, { status: 500 })
    }
    await auditLog('message.read', user.id, { message_id: body.message_id })
    return NextResponse.json({ success: true, message: 'Message marked as read.' })
  } catch (err) {
    logRouteError('admin/messages PATCH', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
    if (limited) return limited

    const { supabase, user, isAdmin } = await getAdminUser()
    if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

    const body = await req.json() as { message_id: number }
    if (!body.message_id) {
      return NextResponse.json({ success: false, message: 'message_id is required.' }, { status: 400 })
    }

    const { error } = await supabase.from('contact_messages').delete().eq('id', body.message_id)
    if (error) {
      console.error('[admin/messages] DELETE:', error.message)
      return NextResponse.json({ success: false, message: 'Failed to delete message.' }, { status: 500 })
    }

    await auditLog('message.delete', user.id, { message_id: body.message_id })
    return NextResponse.json({ success: true, message: 'Message deleted.' })
  } catch (err) {
    logRouteError('admin/messages DELETE', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}
