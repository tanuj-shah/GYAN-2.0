import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Next.js Middleware — Route Protection + Nonce-based CSP
 * Replaces:
 *   - isLoggedIn() guard at top of each PHP page
 *   - isAdmin() guard in includes/admin.php
 *   - Session timeout redirect to login
 *   - Static CSP header (now dynamic with per-request nonce)
 *
 * Protected routes:
 *   /dashboard, /edit-profile, /directory, /blog/create, /vision-2035 → require login
 *   /admin/* → require login + admin role
 *
 * Guest-only routes:
 *   /auth/login, /auth/register → redirect to dashboard if already logged in
 *
 * CSRF Protection:
 *   Supabase auth uses HttpOnly cookies with SameSite=Lax. This prevents cross-site
 *   POST/PATCH/DELETE requests from carrying auth cookies, providing CSRF protection
 *   for all state-changing API routes. No additional CSRF token is required.
 */
export async function middleware(request: NextRequest) {
  // ── HTTPS Enforcement (production only) ──────────────────────────────────
  // Vercel handles HTTP→HTTPS at the edge, but this is defense-in-depth to
  // prevent auth cookies from being sent over plaintext on non-Vercel hosts.
  if (
    process.env.NODE_ENV === 'production' &&
    request.headers.get('x-forwarded-proto') === 'http'
  ) {
    const httpsUrl = request.nextUrl.clone()
    httpsUrl.protocol = 'https'
    return NextResponse.redirect(httpsUrl, 301)
  }

  // Generate a cryptographic nonce for Content Security Policy.
  // Next.js automatically reads this from the CSP header and applies it to inline scripts.
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh session if expired — important for SSR
  const { data: { user } } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // ── Protected Routes (require login) ──────────────────────────────────────
  const protectedPaths = [
    '/dashboard',
    '/edit-profile',
    '/directory',
    '/blog/create',
    '/vision-2035',
  ]

  const isProtected = protectedPaths.some(p => pathname.startsWith(p))
  const isAdminRoute = pathname.startsWith('/admin')

  if (!user && (isProtected || isAdminRoute)) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/login'
    url.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(url)
  }

  // ── Fetch profile ONCE for all subsequent checks ──────────────────────────
  // Previously, separate profile queries were made for admin routes, protected
  // routes, and verify routes (up to 3 queries per request). Now we fetch once
  // and reuse the result for all role/status checks.
  const guestOnlyPaths = ['/auth/login', '/auth/register']
  const verifyPaths = ['/auth/verify-account', '/auth/verify-reset']
  const needsProfile = user && (isAdminRoute || isProtected || verifyPaths.includes(pathname))

  const profile = needsProfile
    ? (await supabase
        .from('profiles')
        .select('role, status')
        .eq('user_id', user.id)
        .single()
      ).data
    : null

  // ── Admin Routes (require admin role) ────────────────────────────────────
  if (user && isAdminRoute) {
    // Suspended admins go to login (not dashboard)
    if (profile?.status === 'suspended') {
      const url = request.nextUrl.clone()
      url.pathname = '/auth/login'
      url.searchParams.set('error', 'suspended')
      return NextResponse.redirect(url)
    }

    if (!profile || profile.role !== 'admin' || profile.status !== 'active') {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return NextResponse.redirect(url)
    }
  }

  // ── Suspended Account Block (protected non-admin routes) ─────────────────
  if (user && isProtected && !isAdminRoute) {
    if (profile?.status === 'suspended') {
      const url = request.nextUrl.clone()
      url.pathname = '/auth/login'
      url.searchParams.set('error', 'suspended')
      return NextResponse.redirect(url)
    }
  }

  // ── Guest-Only Routes (redirect if already logged in) ────────────────────
  if (user) {
    if (guestOnlyPaths.includes(pathname)) {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return NextResponse.redirect(url)
    }

    if (verifyPaths.includes(pathname)) {
      if (profile?.status === 'active') {
        const url = request.nextUrl.clone()
        url.pathname = '/dashboard'
        return NextResponse.redirect(url)
      }

      // Suspended users cannot re-verify — redirect to login with error
      if (profile?.status === 'suspended') {
        const url = request.nextUrl.clone()
        url.pathname = '/auth/login'
        url.searchParams.set('error', 'suspended')
        return NextResponse.redirect(url)
      }
    }
  }

  // Set nonce-based Content Security Policy on the response.
  // 'strict-dynamic' allows scripts loaded by nonced scripts (needed for Next.js chunk loading).
  // 'self' is kept as fallback for older browsers that don't support 'strict-dynamic'.
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://*.supabase.co",
    "connect-src 'self' https://*.supabase.co https://*.supabase.io",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://www.paypal.com",
  ].join('; ')

  supabaseResponse.headers.set('Content-Security-Policy', csp)

  return supabaseResponse
}

export const config = {
  matcher: [
    // Run on all paths except static files, API routes, and auth callback.
    // API routes are excluded because they have their own auth checks and
    // don't need CSP headers (they return JSON, not HTML).
    '/((?!_next/static|_next/image|favicon.ico|img/|api/|auth/callback|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
