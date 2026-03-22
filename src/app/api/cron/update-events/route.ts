/**
 * Cron API Route — Auto-update event statuses.
 * Replaces: includes/cron/update_event_status.php
 *
 * Configure in vercel.json:
 *   { "crons": [{ "path": "/api/cron/update-events", "schedule": "0 0 * * *" }] }
 *
 * Security: Protected by CRON_SECRET env var.
 */

import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { logRouteError } from '@/lib/logger'

export async function GET(request: Request) {
  try {
    // Verify cron secret to prevent unauthorized calls
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const now = new Date().toISOString()
    const supabaseAdmin = getSupabaseAdmin()

    // 1. Close registration for events whose registration_deadline has passed
    const { error: regError } = await supabaseAdmin
      .from('events')
      .update({ registration_enabled: false })
      .eq('registration_enabled', true)
      .not('registration_deadline', 'is', null)
      .lt('registration_deadline', now)

    if (regError) {
      logRouteError('cron/update-events registration close', regError)
    }

    // 2. Transition upcoming events whose event_date has passed to 'past'
    const { data, error } = await supabaseAdmin
      .from('events')
      .update({ event_status: 'past' })
      .eq('event_status', 'upcoming')
      .lt('event_date', now)
      .select('id, title')

    if (error) {
      logRouteError('cron/update-events', error)
      return NextResponse.json({ error: 'Failed to update events.' }, { status: 500 })
    }

    const updated = data?.length ?? 0

    return NextResponse.json({
      success: true,
      updated,
      events: data?.map(e => e.title) ?? [],
    })
  } catch (err) {
    logRouteError('cron/update-events', err)
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 })
  }
}
