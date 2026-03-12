import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

/**
 * POST /api/email/send
 * Server-side email relay using Nodemailer (SMTP).
 * Direct replacement for PHPMailer in the PHP project.
 * Keeps SMTP credentials server-side only.
 * Replaces: includes/mail.php → sendEmail()
 */
export async function POST(request: NextRequest) {
  try {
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
      to,
      subject,
      html,
    })

    return NextResponse.json({ success: true, message: 'Email sent', id: info.messageId })
  } catch (error) {
    console.error('Email route error:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to send email. Check SMTP configuration.' },
      { status: 500 }
    )
  }
}
