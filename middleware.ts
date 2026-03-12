import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Next.js Middleware — Route Protection
 * Replaces:
 *   - isLoggedIn() guard at top of each PHP page
 *   - isAdmin() guard in includes/admin.php
 *   - Session timeout redirect to login
 *
 * Protected routes:
 *   /dashboard, /edit-profile, /directory, /blog/create, /vision-2035 → require login
 *   /admin/* → require login + admin role
 *
 * Guest-only routes:
 *   /auth/login, /auth/register → redirect to dashboard if already logged in
 */
export async function middleware(request: NextRequest) {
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

  // ── Admin Routes (require admin role) ────────────────────────────────────
  if (user && isAdminRoute) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, status')
      .eq('user_id', user.id)
      .single()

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
  // Skip if isAdminRoute — already checked above with full role + status validation
  if (user && isProtected && !isAdminRoute) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('status')
      .eq('user_id', user.id)
      .single()

    if (profile?.status === 'suspended') {
      const url = request.nextUrl.clone()
      url.pathname = '/auth/login'
      url.searchParams.set('error', 'suspended')
      return NextResponse.redirect(url)
    }
  }

  // ── Guest-Only Routes (redirect if already logged in) ────────────────────
  const guestOnlyPaths = ['/auth/login', '/auth/register']
  const verifyPaths = ['/auth/verify-account', '/auth/verify-reset']

  if (user) {
    if (guestOnlyPaths.includes(pathname)) {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return NextResponse.redirect(url)
    }

    if (verifyPaths.includes(pathname)) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('status')
        .eq('user_id', user.id)
        .single()

      if (profile?.status === 'active') {
        const url = request.nextUrl.clone()
        url.pathname = '/dashboard'
        return NextResponse.redirect(url)
      }
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    // Run on all paths except static files, API routes, and auth callback
    '/((?!_next/static|_next/image|favicon.ico|img/|auth/callback|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
