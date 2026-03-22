import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { logAuthEvent } from '@/lib/audit'
import { logRouteError } from '@/lib/logger'

/**
 * Auth Callback Route — handles PKCE code exchange
 *
 * When a user clicks a confirmation/magic link in their email,
 * Supabase redirects them here with a `code` query parameter.
 * We exchange that code for a session, then redirect appropriately.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  // Validate the redirect target to prevent open redirect attacks.
  // Must be a relative path (starts with '/'), must not start with '//' (protocol-relative),
  // and must not contain backslash or encoded sequences that browsers may interpret as absolute URLs.
  const rawNext = searchParams.get('next') ?? '/dashboard'
  let next = '/dashboard'
  try {
    const decoded = decodeURIComponent(rawNext)
    if (
      decoded.startsWith('/') &&
      !decoded.startsWith('//') &&
      !decoded.startsWith('/\\') &&
      !decoded.includes(':')
    ) {
      next = decoded
    }
  } catch {
    // Malformed URI — use default
  }

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // Check if user profile needs activation (new signup)
      const { data: { user } } = await supabase.auth.getUser()

      // Audit log: successful auth callback (email verification or password reset)
      const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
        || request.headers.get('x-real-ip')
        || 'unknown'
      logAuthEvent('auth.callback_success', user?.id ?? null, {
        ip,
        email: user?.email,
      })

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('status')
          .eq('user_id', user.id)
          .single()

        if (profile?.status === 'pending') {
          const { error: activateError } = await supabase
            .from('profiles')
            .update({ status: 'active' })
            .eq('user_id', user.id)

          if (activateError) {
            logRouteError('auth/callback activate profile', activateError)
            // Don't block the redirect — user can still be activated by admin or retry
          }
        }
      }

      const forwardedHost = request.headers.get('x-forwarded-host')
      const isLocalEnv = process.env.NODE_ENV === 'development'

      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`)
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`)
      } else {
        return NextResponse.redirect(`${origin}${next}`)
      }
    }
  }

  // If code exchange failed or no code, redirect to login with error
  return NextResponse.redirect(`${origin}/auth/login?error=auth-code-error`)
}
