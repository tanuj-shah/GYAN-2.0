/**
 * Admin Messages API
 * PATCH  — mark a contact message as read
 * DELETE — delete a contact message
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, isAdmin: false }
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('user_id', user.id).single()
  return { supabase, user, isAdmin: profile?.role === 'admin' }
}

export async function PATCH(req: Request) {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const body = await req.json() as { message_id: number }
  if (!body.message_id) {
    return NextResponse.json({ success: false, message: 'message_id is required.' }, { status: 400 })
  }

  const { error } = await supabase
    .from('contact_messages')
    .update({ status: 'read' })
    .eq('id', body.message_id)

  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  return NextResponse.json({ success: true, message: 'Message marked as read.' })
}

export async function DELETE(req: Request) {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const body = await req.json() as { message_id: number }
  if (!body.message_id) {
    return NextResponse.json({ success: false, message: 'message_id is required.' }, { status: 400 })
  }

  const { error } = await supabase.from('contact_messages').delete().eq('id', body.message_id)
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })

  return NextResponse.json({ success: true, message: 'Message deleted.' })
}
