/**
 * POST /api/auth/login
 * Rate-limit gate for login attempts.
 * The client calls this BEFORE calling supabase.auth.signInWithPassword().
 * If rate-limited, returns 429. Otherwise returns { allowed: true }.
 *
 * This does NOT perform authentication itself — Supabase client-side auth
 * handles session cookies. This endpoint enforces rate limiting and logs
 * login attempts for security auditing.
 */

import { rateLimit } from '@/lib/rate-limit'
import { NextResponse } from 'next/server'
import { logAuthEvent } from '@/lib/audit'

export async function POST(request: Request) {
  // 10 login attempts per 15 minutes per IP
  const limited = await rateLimit(request, {
    prefix: 'auth-login',
    limit: 10,
    window: '15 m',
  })

  // Extract IP for audit logging
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')
    || 'unknown'

  if (limited) {
    logAuthEvent('auth.login_rate_limited', null, { ip })
    return limited
  }

  // Log the login attempt (email is optional — sent by client for audit trail)
  let email: string | undefined
  try {
    const body = await request.json()
    email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : undefined
  } catch {
    // No body or invalid JSON — that's fine, email is optional
  }

  logAuthEvent('auth.login_attempt', null, { ip, ...(email && { email }) })

  return NextResponse.json({ allowed: true })
}
