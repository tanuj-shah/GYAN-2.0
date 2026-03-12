/**
 * Contact Form API Route — GYAN 2.0
 * POST /api/contact
 * Validates fields, inserts into contact_messages table, sends notification email.
 * Replaces: PHP form handler in public/contact.php
 */

import { createClient } from '@/lib/supabase/server'
import { getContactNotificationHtml } from '@/lib/email'
import { NextResponse } from 'next/server'

const ADMIN_EMAIL = 'gyan@ird.com.np'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, subject, message } = body

    // ── Validate ──────────────────────────────────────────────────
    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return NextResponse.json({ success: false, message: 'All fields are required.' }, { status: 400 })
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, message: 'Please enter a valid email address.' }, { status: 400 })
    }

    if (message.trim().length < 10) {
      return NextResponse.json({ success: false, message: 'Message must be at least 10 characters.' }, { status: 400 })
    }

    // ── Insert to DB ───────────────────────────────────────────────
    const supabase = await createClient()
    const { error: dbError } = await supabase
      .from('contact_messages')
      .insert({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        subject: subject.trim(),
        message: message.trim(),
        status: 'new',
      })

    if (dbError) {
      console.error('Contact DB insert error:', dbError)
      return NextResponse.json({ success: false, message: 'Failed to save your message. Please try again.' }, { status: 500 })
    }

    // ── Send Email Notification ─────────────────────────────────────
    // Fire-and-forget: don't fail the request if email fails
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
          subject: `[GYAN Contact] ${subject.trim()}`,
          html: getContactNotificationHtml({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() }),
        }),
      })
    } catch (emailErr) {
      console.error('Contact email notification failed:', emailErr)
      // Don't return error — message was saved successfully
    }

    return NextResponse.json({ success: true, message: 'Your message has been sent! We\'ll get back to you within 24 hours.' })
  } catch (err) {
    console.error('Contact route error:', err)
    return NextResponse.json({ success: false, message: 'An unexpected error occurred. Please try again.' }, { status: 500 })
  }
}
