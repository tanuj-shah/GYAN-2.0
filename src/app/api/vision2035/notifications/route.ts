/**
 * GET  /api/vision2035/notifications — fetch user's notifications (latest 20)
 * PATCH /api/vision2035/notifications — mark a notification as read
 */

import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { logRouteError } from '@/lib/logger'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized.' }, { status: 401 })
    }

    const { data, error } = await supabase
      .from('vision_notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) throw error

    return NextResponse.json({ success: true, data: data ?? [] })
  } catch (err) {
    logRouteError('notifications GET', err)
    return NextResponse.json({ success: false, message: 'Server error.' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized.' }, { status: 401 })
    }

    const { id } = await request.json()
    if (!id) {
      return NextResponse.json({ success: false, message: 'Notification ID required.' }, { status: 400 })
    }

    const { error } = await supabase
      .from('vision_notifications')
      .update({ is_read: true })
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) throw error

    return NextResponse.json({ success: true, message: 'Marked as read.' })
  } catch (err) {
    logRouteError('notifications PATCH', err)
    return NextResponse.json({ success: false, message: 'Server error.' }, { status: 500 })
  }
}
