'use client'

/**
 * Forgot Password Page
 * Auth: Supabase resetPasswordForEmail() — sends OTP code to email
 * After sending, redirects to /auth/verify-reset for OTP entry
 */

import { useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Toast } from '@/components/ui/Toast'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const clearError = useCallback(() => setError(null), [])
  const clearSuccess = useCallback(() => setSuccess(null), [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      // Check if the email is registered before sending reset OTP
      const checkRes = await fetch('/api/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      const { registered } = await checkRes.json()

      if (!registered) {
        setError('This email is not registered. Please check the address or create an account.')
        return
      }

      const supabase = createClient()
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback?next=/auth/reset-password`,
      })

      if (resetError) {
        setError('Unable to send reset email. Please try again.')
        return
      }

      // Redirect to verify-reset page for OTP entry
      router.push(`/auth/verify-reset?email=${encodeURIComponent(email)}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-white z-0" />

      {/* Toast popups — fixed top-right, do not block fields */}
      <Toast message={error} type="error" onClose={clearError} />
      <Toast message={success} type="success" onClose={clearSuccess} />

      <div className="max-w-md mx-auto px-6 relative z-10">
        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 p-10 overflow-hidden">
          <div className="text-center mb-10">
            <span className="text-primary font-black uppercase tracking-widest text-xs mb-4 block">
              Account Recovery
            </span>
            <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none mb-4">
              Forgot Password?
            </h2>
            <p className="text-gray-500 font-medium">Enter your email to receive a password reset code.</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-black text-gray-900 uppercase tracking-wider mb-3">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email" id="email" required
                value={email} onChange={e => setEmail(e.target.value)}
                className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:border-primary focus:ring-0 transition-colors font-medium bg-gray-50 focus:bg-white"
                placeholder="john@example.com"
              />
            </div>

            <div className="pt-4">
              <button type="submit" disabled={isLoading}
                className="w-full bg-primary hover:bg-red-700 text-white font-black text-sm uppercase tracking-widest py-4 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : 'Send Reset Code'}
              </button>
            </div>

            <div className="text-center pt-4 border-t border-gray-50 mt-6">
              <p className="text-gray-500 font-medium text-sm">
                Remembered your password?{' '}
                <Link href="/auth/login" className="text-primary font-bold uppercase tracking-widest text-xs hover:underline ml-1">
                  Login
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
