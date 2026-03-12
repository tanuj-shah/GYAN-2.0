/**
 * Newsletter Subscription API Route — GYAN 2.0
 * POST /api/newsletter
 * Validates email, attempts to store in newsletter_subscribers table.
 * Falls back to notifying admin via email if table doesn't exist yet.
 * Replaces: footer newsletter form handler (PHP project had no backend for this).
 */

import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

const ADMIN_EMAIL = 'gyan@ird.com.np'

export async function POST(request: Request) {
  try {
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
    const supabase = await createClient()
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
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
        await fetch(`${baseUrl}/api/email/send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-secret': process.env.INTERNAL_API_SECRET || '',
          },
          body: JSON.stringify({
            to: ADMIN_EMAIL,
            subject: '[GYAN Newsletter] New Subscriber',
            html: `<p>New newsletter subscription request from: <strong>${normalizedEmail}</strong></p><p>Please add this email to the newsletter list.</p>`,
          }),
        })
      } catch (emailErr) {
        console.error('Newsletter fallback email failed:', emailErr)
      }
    }

    return NextResponse.json({ success: true, message: "You're subscribed! Thanks for joining the GYAN Alliance Insider." })
  } catch (err) {
    console.error('Newsletter route error:', err)
    return NextResponse.json({ success: false, message: 'An unexpected error occurred. Please try again.' }, { status: 500 })
  }
}
