/**
 * Contact Form API Route — GYAN 2.0
 * POST /api/contact
 * Validates fields, inserts into contact_messages table, sends notification email.
 * Replaces: PHP form handler in public/contact.php
 */

import { createClient } from '@/lib/supabase/server'
import { getContactNotificationHtml } from '@/lib/email'
import { rateLimit } from '@/lib/rate-limit'
import { NextResponse } from 'next/server'
import { logRouteError } from '@/lib/logger'
import { getAdminEmails } from '@/lib/supabase-admin'
import { ORG_EMAIL } from '@/lib/constants'

export async function POST(request: Request) {
  try {
    // Rate limit: 5 requests per minute per IP
    const limited = await rateLimit(request, { prefix: 'contact', limit: 5, window: '1 m' })
    if (limited) return limited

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

    // Max-length validation to prevent oversized payloads / DB bloat
    if (name.trim().length > 100) {
      return NextResponse.json({ success: false, message: 'Name must be under 100 characters.' }, { status: 400 })
    }
    if (subject.trim().length > 200) {
      return NextResponse.json({ success: false, message: 'Subject must be under 200 characters.' }, { status: 400 })
    }
    if (message.trim().length > 5000) {
      return NextResponse.json({ success: false, message: 'Message must be under 5,000 characters.' }, { status: 400 })
    }

    // ── Insert to DB ───────────────────────────────────────────────
    const supabase = await createClient()

    // Link message to logged-in user if available
    const { data: { user } } = await supabase.auth.getUser()

    // Strip HTML tags from user input before storage (defense-in-depth against stored XSS)
    const stripTags = (s: string) => s.replace(/<[^>]*>/g, '')

    const { error: dbError } = await supabase
      .from('contact_messages')
      .insert({
        name: stripTags(name.trim()),
        email: email.trim().toLowerCase(),
        subject: stripTags(subject.trim()),
        message: stripTags(message.trim()),
        status: 'new',
        user_id: user?.id ?? null,
      })

    if (dbError) {
      logRouteError('contact DB insert', dbError)
      return NextResponse.json({ success: false, message: 'Failed to save your message. Please try again.' }, { status: 500 })
    }

    // ── Send Email Notification ─────────────────────────────────────
    // Fire-and-forget: don't fail the request if email fails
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
            subject: `[GYAN Contact] ${subject.trim()}`,
            html: getContactNotificationHtml({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() }),
          }),
          signal: controller.signal,
        })
      } finally {
        clearTimeout(timeout)
      }
    } catch (emailErr) {
      logRouteError('contact email notification', emailErr)
      // Don't return error — message was saved successfully
    }

    return NextResponse.json({ success: true, message: 'Your message has been sent! We\'ll get back to you within 24 hours.' })
  } catch (err) {
    logRouteError('contact', err)
    return NextResponse.json({ success: false, message: 'An unexpected error occurred. Please try again.' }, { status: 500 })
  }
}
