'use client'

/**
 * Verify Reset Page
 * OTP verification for password reset.
 * User enters the 6-digit code from their email, then is redirected to reset-password.
 */

import { useState, useRef, useCallback, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Toast } from '@/components/ui/Toast'

function VerifyResetContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') || ''

  const [emailInput, setEmailInput] = useState(email)
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', ''])
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(
    email ? 'A password reset code has been sent to your email.' : null
  )
  const clearError = useCallback(() => setError(null), [])
  const clearSuccess = useCallback(() => setSuccess(null), [])
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])
  const [cooldown, setCooldown] = useState(email ? 60 : 0)

  // Cooldown timer — prevents resend within Supabase's 60s rate limit
  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  function handleOtpChange(index: number, value: string) {
    const digit = value.replace(/\D/g, '').slice(-1)
    const newOtp = [...otp]
    newOtp[index] = digit
    setOtp(newOtp)

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  function handleOtpPaste(e: React.ClipboardEvent) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length > 0) {
      const newOtp = [...otp]
      for (let i = 0; i < 6; i++) {
        newOtp[i] = pasted[i] || ''
      }
      setOtp(newOtp)
      const nextEmpty = newOtp.findIndex(d => !d)
      inputRefs.current[nextEmpty === -1 ? 5 : nextEmpty]?.focus()
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault()
    const token = otp.join('')
    const verifyEmail = emailInput || email

    if (!verifyEmail) {
      setError('Please enter your email address.')
      return
    }
    if (token.length !== 6) {
      setError('Please enter all 6 digits of the reset code.')
      return
    }

    setIsVerifying(true)
    setError(null)

    try {
      const supabase = createClient()
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: verifyEmail,
        token,
        type: 'recovery',
      })

      if (verifyError) {
        setError('Invalid or expired code. Please try again or request a new one.')
        return
      }

      // OTP verified — session is now set, redirect to reset-password
      router.push('/auth/reset-password')
    } catch {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsVerifying(false)
    }
  }

  async function handleResend() {
    const resendEmail = emailInput || email
    if (!resendEmail) {
      setError('Please enter your email address first.')
      return
    }
    if (cooldown > 0) {
      setError(`Please wait ${cooldown} seconds before requesting a new code.`)
      return
    }
    setIsResending(true)
    setError(null)
    setSuccess(null)

    try {
      const supabase = createClient()
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(resendEmail, {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback?next=/auth/reset-password`,
      })

      if (resetError) {
        setError('Failed to resend reset code. Please try again.')
        return
      }

      setSuccess('A new reset code has been sent to your email.')
      setOtp(['', '', '', '', '', ''])
      setCooldown(60)
    } catch {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsResending(false)
    }
  }

  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-white z-0" />

      {/* Toast popups — fixed top-right, do not block fields */}
      <Toast message={error} type="error" onClose={clearError} />
      <Toast message={success} type="success" onClose={clearSuccess} duration={8000} />

      <div className="max-w-md mx-auto px-6 relative z-10">
        <div className="bg-white rounded-[2rem] shadow-2xl border border-gray-100 p-8 overflow-hidden">
          <div className="text-center mb-6">
            <span className="text-primary font-black uppercase tracking-widest text-xs mb-3 block">
              Password Recovery
            </span>
            <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter leading-none mb-3">
              Enter Reset Code
            </h2>
          </div>

          {/* Email icon */}
          <div className="flex justify-center mb-5">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
              <svg className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
          </div>

          <div className="text-center space-y-2 mb-6">
            <p className="text-gray-600 font-medium text-sm leading-relaxed">
              We&apos;ve sent a password reset code to:
            </p>
            {(email || emailInput) && (
              <p className="text-primary font-black text-base">{email || emailInput}</p>
            )}
            <p className="text-gray-500 text-xs leading-relaxed">
              Enter the <strong>6-digit code</strong> from the email to reset your password.
            </p>
          </div>

          {/* Email field — shown only if no email in URL */}
          {!email && (
            <div className="mb-4">
              <label htmlFor="email" className="block text-sm font-black text-gray-900 uppercase tracking-wider mb-2">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email" id="email"
                value={emailInput} onChange={e => setEmailInput(e.target.value)}
                required
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:border-primary focus:ring-0 transition-colors font-medium bg-gray-50 focus:bg-white text-sm"
                placeholder="john@example.com"
              />
            </div>
          )}

          {/* OTP Input */}
          <form onSubmit={handleVerifyOtp}>
            <div className="mb-4">
              <label className="block text-sm font-black text-gray-900 uppercase tracking-wider mb-3 text-center">
                Reset Code
              </label>
              <div className="flex justify-center items-center gap-2 sm:gap-3" onPaste={handleOtpPaste}>
                {otp.map((digit, i) => (
                  <div key={i} className="flex items-center">
                    <input
                      ref={el => { inputRefs.current[i] = el }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpChange(i, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(i, e)}
                      className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-black border-2 border-gray-200 rounded-xl focus:border-primary focus:ring-0 transition-colors bg-gray-50 focus:bg-white text-gray-900"
                      aria-label={`Digit ${i + 1}`}
                    />
                    {i === 2 && <div className="w-3 sm:w-4 flex justify-center text-gray-300 font-bold text-lg">-</div>}
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" disabled={isVerifying}
              className="w-full bg-primary hover:bg-red-700 text-white font-black text-sm uppercase tracking-widest py-3.5 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mb-4"
            >
              {isVerifying ? (
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : 'Verify & Reset Password'}
            </button>
          </form>

          <div className="text-center space-y-3">
            <p className="text-gray-500 font-medium text-sm">
              Didn&apos;t receive the code?{' '}
              <button type="button" onClick={handleResend} disabled={isResending || cooldown > 0}
                className="text-primary font-bold uppercase tracking-widest text-xs hover:underline ml-1 disabled:opacity-50">
                {isResending ? 'Sending...' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}
              </button>
            </p>
            <p className="text-gray-400 text-xs">
              <Link href="/auth/forgot-password" className="hover:text-primary">Back to Forgot Password</Link>
              {' · '}
              <Link href="/auth/login" className="hover:text-primary">Back to Login</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function VerifyResetPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>}>
      <VerifyResetContent />
    </Suspense>
  )
}
