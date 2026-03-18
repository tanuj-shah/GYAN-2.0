import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { rateLimit } from '@/lib/rate-limit'

/**
 * POST /api/email/send
 * Server-side email relay using Nodemailer (SMTP).
 * Direct replacement for PHPMailer in the PHP project.
 * Keeps SMTP credentials server-side only.
 * Replaces: includes/mail.php → sendEmail()
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limit: 20 emails per minute (defense-in-depth alongside secret check)
    const limited = await rateLimit(request, { prefix: 'email-send', limit: 20, window: '1 m' })
    if (limited) return limited

    // Verify internal caller — only server-side routes should call this endpoint
    const internalSecret = request.headers.get('x-internal-secret')
    if (!process.env.INTERNAL_API_SECRET || internalSecret !== process.env.INTERNAL_API_SECRET) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const { to, subject, html, from } = await request.json()

    if (!to || !subject || !html) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields: to, subject, html' },
        { status: 400 }
      )
    }

    // Validate email format (supports comma-separated recipients for admin notifications)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const recipients = typeof to === 'string' ? to.split(',').map((e: string) => e.trim()).filter(Boolean) : []
    if (recipients.length === 0 || !recipients.every((e: string) => emailRegex.test(e))) {
      return NextResponse.json(
        { success: false, message: 'Invalid recipient email format.' },
        { status: 400 }
      )
    }

    // Enforce size limits to prevent abuse
    if (typeof subject !== 'string' || subject.length > 500) {
      return NextResponse.json(
        { success: false, message: 'Subject must be a string under 500 characters.' },
        { status: 400 }
      )
    }

    if (typeof html !== 'string' || html.length > 100_000) {
      return NextResponse.json(
        { success: false, message: 'Email body must be under 100KB.' },
        { status: 400 }
      )
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })

    const info = await transporter.sendMail({
      from: from || `${process.env.SMTP_FROM_NAME} <${process.env.SMTP_FROM_EMAIL}>`,
      to: recipients.join(', '),
      subject,
      html,
    })

    return NextResponse.json({ success: true, message: 'Email sent', id: info.messageId })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('[email/send]', message)
    return NextResponse.json(
      { success: false, message: 'Failed to send email. Check SMTP configuration.' },
      { status: 500 }
    )
  }
}
