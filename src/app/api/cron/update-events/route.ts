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
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  try {
    // Verify cron secret to prevent unauthorized calls
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = await createClient()

    // Transition upcoming events whose event_date has passed to 'past'
    const { data, error } = await supabase
      .from('events')
      .update({ event_status: 'past' })
      .eq('event_status', 'upcoming')
      .lt('event_date', new Date().toISOString())
      .select('id, title')

    if (error) {
      console.error('[cron/update-events] Error:', error.message)
      return NextResponse.json({ error: 'Failed to update events.' }, { status: 500 })
    }

    const updated = data?.length ?? 0
    console.log(`[cron/update-events] Transitioned ${updated} event(s) to 'past'.`)

    return NextResponse.json({
      success: true,
      updated,
      events: data?.map(e => e.title) ?? [],
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[cron/update-events]', message)
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 })
  }
}
