'use client'

/**
 * Login Page
 * Replaces: public/login.php
 * Auth: Supabase signInWithPassword() — replaces PHP session + PDO verify
 */

import { useState, Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Validate redirect target to prevent open redirect attacks.
  // Decode first to catch encoded bypass attempts (e.g. /%2F%2Fevil.com).
  const raw = searchParams.get('redirectTo') || ''
  let redirectTo = '/dashboard'
  try {
    const decoded = decodeURIComponent(raw)
    if (
      decoded.startsWith('/') &&
      !decoded.startsWith('//') &&
      !decoded.startsWith('/\\') &&
      !decoded.includes(':')
    ) {
      redirectTo = decoded
    }
  } catch {
    // Malformed URI — use default
  }
  const errorParam = searchParams.get('error')

  const resetParam = searchParams.get('reset')
  const { setFlash } = useAuthStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(
    errorParam === 'suspended' ? 'Your account has been suspended. Please contact support.' : null
  )
  const [successMsg] = useState<string | null>(
    resetParam === 'success' ? 'Password reset successfully. Please login with your new password.' : null
  )

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    // Rate-limit check: call server endpoint before attempting auth
    try {
      const rateRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (rateRes.status === 429) {
        setError('Too many login attempts. Please try again later.')
        setIsLoading(false)
        return
      }
    } catch {
      // If rate-limit check fails (e.g. network), allow login attempt to proceed
    }

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setIsLoading(false)
      if (authError.message.toLowerCase().includes('email not confirmed')) {
        // Resend confirmation and redirect to verify page
        await supabase.auth.resend({
          type: 'signup',
          email,
          options: {
            emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback?next=/dashboard`,
          },
        })
        router.push(`/auth/verify-account?email=${encodeURIComponent(email)}`)
        return
      }
      setError(authError.message)
      return
    }

    // Check account status
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('status')
        .eq('user_id', user.id)
        .single()

      if (profile?.status === 'suspended') {
        await supabase.auth.signOut()
        setError('Your account has been suspended. Please contact support.')
        setIsLoading(false)
        return
      }

      if (profile?.status === 'pending') {
        await supabase.auth.signOut()
        router.push(`/auth/verify-account?email=${encodeURIComponent(email)}`)
        return
      }
    }

    setFlash({ type: 'success', message: 'Welcome back!' })
    router.push(redirectTo)
    router.refresh()
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-white">
      {/* Mountain backdrop */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/img/mountain.webp"
          alt=""
          fill
          className="object-cover object-top opacity-20 -translate-y-12"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-white via-transparent to-blue-50/30" />
      </div>

      {/* Decorative flags */}
      <div className="absolute inset-0 pointer-events-none hidden md:block select-none overflow-hidden" aria-hidden="true">
        <Image src="/img/flag.webp" alt="" width={256} height={400}
          className="absolute left-0 top-1/2 -translate-y-1/2 w-32 lg:w-64 opacity-50 object-contain" />
        <Image src="/img/flag.webp" alt="" width={256} height={400}
          className="absolute right-0 top-1/2 -translate-y-1/2 w-32 lg:w-64 opacity-40 object-contain scale-x-[-1]" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        {/* Header text */}
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8">
          <div className="inline-flex items-center justify-center space-x-2 mb-6">
            <div className="h-1 w-8 bg-primary" />
            <p className="text-xs font-bold text-primary uppercase tracking-widest">Gateway to Legacy</p>
            <div className="h-1 w-8 bg-primary" />
          </div>
          <h2 className="text-4xl font-black text-gray-900 uppercase tracking-tighter leading-none mb-4">
            Global Login
          </h2>
          <p className="text-gray-500 font-medium">
            Step into the elite circle of Nepal&apos;s global innovators.
          </p>
        </div>

        {/* Form card */}
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white/80 backdrop-blur-xl py-10 px-6 shadow-2xl border border-gray-100 rounded-[2.5rem] sm:px-12">

            {/* Success message (e.g. after password reset) */}
            {successMsg && (
              <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6 rounded-r-lg flex items-start gap-3">
                <svg className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-green-700 font-medium">{successMsg}</p>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg flex items-start gap-3">
                <svg className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-2 ml-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                  </div>
                  <input
                    id="email" type="email" autoComplete="email" required
                    placeholder="your.name@global.com"
                    value={email} onChange={e => setEmail(e.target.value)}
                    className="block w-full pl-11 pr-4 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-2 ml-1">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    id="password" type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password" required placeholder="••••••••"
                    value={password} onChange={e => setPassword(e.target.value)}
                    className="block w-full pl-11 pr-12 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-primary transition-colors focus:outline-none"
                  >
                    {showPassword ? (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Remember me + Forgot password */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center">
                  <input id="remember_me" type="checkbox"
                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded-lg cursor-pointer" />
                  <label htmlFor="remember_me" className="ml-2 block text-xs font-bold text-gray-600 uppercase tracking-wider cursor-pointer">
                    Remember Me
                  </label>
                </div>
                <Link href="/auth/forgot-password" className="text-xs font-bold text-primary hover:text-red-700 uppercase tracking-wider transition-colors">
                  Forgot Password?
                </Link>
              </div>

              {/* Submit */}
              <div className="pt-2">
                <button
                  type="submit" disabled={isLoading}
                  className="w-full flex justify-center items-center gap-2 py-4 px-6 border border-transparent rounded-2xl shadow-lg text-sm font-black text-white bg-primary hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transform active:scale-[0.98] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <>
                      Login
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                      </svg>
                    </>
                  )}
                </button>
              </div>

              <div className="text-center pt-4">
                <p className="text-xs font-medium text-gray-500">
                  New to the Alliance?{' '}
                  <Link href="/auth/register" className="text-primary font-bold hover:underline">
                    Request Access
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>}>
      <LoginForm />
    </Suspense>
  )
}
