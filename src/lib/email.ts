/**
 * Email service using Resend.
 * Replaces: includes/mail.php → sendEmail() wrapper
 * SMTP credentials replaced by RESEND_API_KEY environment variable.
 *
 * Usage: await sendEmail({ to, subject, html })
 */

import { sanitize } from '@/lib/utils'

interface SendEmailOptions {
  to: string
  subject: string
  html: string
  from?: string
}

interface EmailResult {
  success: boolean
  message: string
  id?: string
}

/**
 * Send an email via the /api/email/send Next.js API route.
 * This keeps the Resend API key server-side only.
 *
 * Replaces: sendEmail($to, $subject, $body) in includes/mail.php
 */
export async function sendEmail(options: SendEmailOptions): Promise<EmailResult> {
  try {
    const response = await fetch('/api/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-secret': process.env.INTERNAL_API_SECRET || '',
      },
      body: JSON.stringify(options),
    })

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Email send error:', error)
    return { success: false, message: 'Failed to send email' }
  }
}

// ─── Email Templates ───────────────────────────────────────────────────────

/**
 * OTP verification email template.
 * Replaces: registration OTP email in includes/auth.php
 */
export function getOtpEmailHtml(otpCode: string, name: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: Inter, Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
        <div style="background: linear-gradient(135deg, #DC143C, #003893); padding: 40px 30px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">GYAN</h1>
          <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 13px; letter-spacing: 2px; text-transform: uppercase;">Global Youth Alliance for Nepal</p>
        </div>
        <div style="padding: 40px 30px;">
          <h2 style="color: #1A1A1A; font-size: 22px; margin: 0 0 16px;">Verify Your Account</h2>
          <p style="color: #555; line-height: 1.6; margin: 0 0 24px;">Hello ${sanitize(name)}, welcome to GYAN! Please use the verification code below to activate your account.</p>
          <div style="background: #f8f8f8; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0; border: 1px solid #e5e5e5;">
            <p style="margin: 0 0 8px; color: #888; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Your Verification Code</p>
            <p style="margin: 0; font-size: 42px; font-weight: 800; color: #DC143C; letter-spacing: 8px;">${otpCode}</p>
            <p style="margin: 8px 0 0; color: #888; font-size: 13px;">Valid for 15 minutes</p>
          </div>
          <p style="color: #888; font-size: 13px; margin: 0;">If you did not create a GYAN account, please ignore this email.</p>
        </div>
        <div style="background: #f8f8f8; padding: 20px 30px; text-align: center; border-top: 1px solid #eee;">
          <p style="margin: 0; color: #aaa; font-size: 12px;">© 2026 GYAN — Global Youth Alliance for Nepal</p>
          <p style="margin: 4px 0 0; color: #aaa; font-size: 12px;">gyan@ird.com.np</p>
        </div>
      </div>
    </body>
    </html>
  `
}

/**
 * Password reset OTP email template.
 */
export function getPasswordResetEmailHtml(otpCode: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: Inter, Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
        <div style="background: linear-gradient(135deg, #DC143C, #003893); padding: 40px 30px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 800;">GYAN</h1>
          <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 13px; letter-spacing: 2px; text-transform: uppercase;">Global Youth Alliance for Nepal</p>
        </div>
        <div style="padding: 40px 30px;">
          <h2 style="color: #1A1A1A; font-size: 22px; margin: 0 0 16px;">Password Reset Request</h2>
          <p style="color: #555; line-height: 1.6; margin: 0 0 24px;">Use the code below to reset your password. This code expires in 15 minutes.</p>
          <div style="background: #f8f8f8; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0; border: 1px solid #e5e5e5;">
            <p style="margin: 0 0 8px; color: #888; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Reset Code</p>
            <p style="margin: 0; font-size: 42px; font-weight: 800; color: #DC143C; letter-spacing: 8px;">${otpCode}</p>
            <p style="margin: 8px 0 0; color: #888; font-size: 13px;">Valid for 15 minutes</p>
          </div>
          <p style="color: #888; font-size: 13px; margin: 0;">If you did not request a password reset, please ignore this email and your password will remain unchanged.</p>
        </div>
        <div style="background: #f8f8f8; padding: 20px 30px; text-align: center; border-top: 1px solid #eee;">
          <p style="margin: 0; color: #aaa; font-size: 12px;">© 2026 GYAN — Global Youth Alliance for Nepal</p>
        </div>
      </div>
    </body>
    </html>
  `
}

/**
 * Contact form notification email sent to admin.
 */
export function getContactNotificationHtml(data: {
  name: string
  email: string
  subject: string
  message: string
}): string {
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: Inter, Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; padding: 30px;">
        <h2 style="color: #DC143C; margin: 0 0 24px;">New Contact Message — GYAN</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 8px 0; color: #888; width: 100px;">From:</td><td style="padding: 8px 0; color: #1A1A1A; font-weight: 600;">${sanitize(data.name)}</td></tr>
          <tr><td style="padding: 8px 0; color: #888;">Email:</td><td style="padding: 8px 0; color: #1A1A1A;">${sanitize(data.email)}</td></tr>
          <tr><td style="padding: 8px 0; color: #888;">Subject:</td><td style="padding: 8px 0; color: #1A1A1A;">${sanitize(data.subject)}</td></tr>
        </table>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #888; font-size: 13px; margin: 0 0 8px;">Message:</p>
        <p style="color: #1A1A1A; line-height: 1.6; white-space: pre-wrap; background: #f8f8f8; padding: 16px; border-radius: 8px;">${sanitize(data.message)}</p>
      </div>
    </body>
    </html>
  `
}
