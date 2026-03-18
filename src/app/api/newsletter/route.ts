/**
 * Newsletter Subscription API Route — GYAN 2.0
 * POST /api/newsletter
 * Validates email, attempts to store in newsletter_subscribers table.
 * Falls back to notifying admin via email if table doesn't exist yet.
 * Replaces: footer newsletter form handler (PHP project had no backend for this).
 */

import { createClient } from '@/lib/supabase/server'
import { rateLimit } from '@/lib/rate-limit'
import { NextResponse } from 'next/server'
import { logRouteError } from '@/lib/logger'
import { sanitize } from '@/lib/utils'
import { getAdminEmails } from '@/lib/supabase-admin'
import { ORG_EMAIL } from '@/lib/constants'

export async function POST(request: Request) {
  try {
    // Rate limit: 3 requests per minute per IP
    const limited = await rateLimit(request, { prefix: 'newsletter', limit: 3, window: '1 m' })
    if (limited) return limited

    // ── Auth check: members only ──────────────────────────────────
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, message: 'Please log in to subscribe to the newsletter.' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('status')
      .eq('user_id', user.id)
      .single()

    if (!profile || profile.status !== 'active') {
      return NextResponse.json({ success: false, message: 'Only active members can subscribe to the newsletter.' }, { status: 403 })
    }

    const body = await request.json()
    const { email } = body

    // ── Validate ──────────────────────────────────────────────────
    if (!email?.trim()) {
      return NextResponse.json({ success: false, message: 'Email address is required.' }, { status: 400 })
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json({ success: false, message: 'Please enter a valid email address.' }, { status: 400 })
    }

    const normalizedEmail = email.trim().toLowerCase()

    // ── Try to store in newsletter_subscribers table ───────────────
    const { error: dbError } = await supabase
      .from('newsletter_subscribers')
      .insert({ email: normalizedEmail })

    // If table doesn't exist (error code 42P01) or duplicate (23505), handle gracefully
    if (dbError) {
      if (dbError.code === '23505') {
        // Duplicate email — treat as success
        return NextResponse.json({ success: true, message: "You're already subscribed! We'll keep you updated." })
      }
      // Table doesn't exist or other DB error — fall back to email notification
      console.warn('Newsletter DB error (table may not exist yet):', dbError.code, dbError.message)
      try {
        const adminEmails = await getAdminEmails()
        const notifyTo = adminEmails.length > 0 ? adminEmails.join(', ') : ORG_EMAIL

        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 10000)
        try {
          await fetch(`${baseUrl}/api/email/send`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-internal-secret': process.env.INTERNAL_API_SECRET || '',
            },
            body: JSON.stringify({
              to: notifyTo,
              subject: '[GYAN Newsletter] New Subscriber',
              html: `<p>New newsletter subscription request from: <strong>${sanitize(normalizedEmail)}</strong></p><p>Please add this email to the newsletter list.</p>`,
            }),
            signal: controller.signal,
          })
        } finally {
          clearTimeout(timeout)
        }
      } catch (emailErr) {
        logRouteError('newsletter fallback email', emailErr)
      }
    }

    return NextResponse.json({ success: true, message: "You're subscribed! Thanks for joining the GYAN Alliance Insider." })
  } catch (err) {
    logRouteError('newsletter', err)
    return NextResponse.json({ success: false, message: 'An unexpected error occurred. Please try again.' }, { status: 500 })
  }
}
