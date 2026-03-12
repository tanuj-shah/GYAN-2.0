'use client'

/**
 * Forgot Password Page
 * Auth: Supabase resetPasswordForEmail() — sends OTP code to email
 * After sending, redirects to /auth/verify-reset for OTP entry
 */

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function AlertBox({ type, message }: { type: 'error' | 'success'; message: string }) {
  const isError = type === 'error'
  return (
    <div className={`${isError ? 'bg-red-50 border-red-500' : 'bg-green-50 border-green-500'} border-l-4 p-4 mb-6 rounded-r-lg`}>
      <div className="flex">
        <div className="flex-shrink-0">
          <svg className={`h-5 w-5 ${isError ? 'text-red-500' : 'text-green-500'}`} viewBox="0 0 20 20" fill="currentColor">
            {isError ? (
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            ) : (
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            )}
          </svg>
        </div>
        <div className="ml-3">
          <p className={`text-sm font-medium ${isError ? 'text-red-700' : 'text-green-700'}`}>{message}</p>
        </div>
      </div>
    </div>
  )
}

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const supabase = createClient()
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback?next=/auth/reset-password`,
      })

      if (resetError) {
        setError('Unable to send reset email. Please check the address and try again.')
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

      <div className="max-w-md mx-auto px-6 relative z-10">
        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 p-10 overflow-hidden">
          <div className="text-center mb-10">
            <span className="text-[#DC143C] font-black uppercase tracking-widest text-xs mb-4 block">
              Account Recovery
            </span>
            <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none mb-4">
              Forgot Password?
            </h2>
            <p className="text-gray-500 font-medium">Enter your email to receive a password reset code.</p>
          </div>

          {error && <AlertBox type="error" message={error} />}
          {success && <AlertBox type="success" message={success} />}

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-black text-gray-900 uppercase tracking-wider mb-3">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email" id="email" required
                value={email} onChange={e => setEmail(e.target.value)}
                className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:border-[#DC143C] focus:ring-0 transition-colors font-medium bg-gray-50 focus:bg-white"
                placeholder="john@example.com"
              />
            </div>

            <div className="pt-4">
              <button type="submit" disabled={isLoading}
                className="w-full bg-[#DC143C] hover:bg-red-700 text-white font-black text-sm uppercase tracking-widest py-4 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
                <Link href="/auth/login" className="text-[#DC143C] font-bold uppercase tracking-widest text-xs hover:underline ml-1">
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
