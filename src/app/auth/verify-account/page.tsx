'use client'

/**
 * Verify Account Page
 * Supports both magic link (PKCE) and 6-digit OTP verification.
 * Magic link: user clicks link in email → /auth/callback exchanges code → session
 * OTP: user enters 6-digit code here → verifyOtp() → session
 */

import { useState, useRef, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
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

function VerifyAccountForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const emailFromUrl = searchParams.get('email') || ''
  const isNew = searchParams.get('new') === '1'

  const [email, setEmail] = useState(emailFromUrl)
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '', '', ''])
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(
    isNew ? 'Account created! Check your email for a verification link or enter the 6-digit code below.' : null
  )
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  function handleOtpChange(index: number, value: string) {
    // Only allow digits
    const digit = value.replace(/\D/g, '').slice(-1)
    const newOtp = [...otp]
    newOtp[index] = digit
    setOtp(newOtp)

    // Auto-focus next input
    if (digit && index < 7) {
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
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 8)
    if (pasted.length > 0) {
      const newOtp = [...otp]
      for (let i = 0; i < 8; i++) {
        newOtp[i] = pasted[i] || ''
      }
      setOtp(newOtp)
      // Focus the next empty input or the last one
      const nextEmpty = newOtp.findIndex(d => !d)
      inputRefs.current[nextEmpty === -1 ? 7 : nextEmpty]?.focus()
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault()
    const token = otp.join('')
    const verifyEmail = email || emailFromUrl

    if (!verifyEmail) {
      setError('Please enter your email address.')
      return
    }
    if (token.length !== 8) {
      setError('Please enter all 8 digits of the verification code.')
      return
    }

    setIsVerifying(true)
    setError(null)

    try {
      const supabase = createClient()
      const { data, error: verifyError } = await supabase.auth.verifyOtp({
        email: verifyEmail,
        token,
        type: 'email',
      })

      if (verifyError) {
        setError('Invalid or expired verification code. Please try again or use the email link.')
        return
      }

      // Activate profile if pending
      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('status')
          .eq('user_id', data.user.id)
          .single()

        if (profile?.status === 'pending') {
          await supabase
            .from('profiles')
            .update({ status: 'active' })
            .eq('user_id', data.user.id)
        }
      }

      router.push('/dashboard?welcome=1')
    } catch {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsVerifying(false)
    }
  }

  async function handleResend() {
    const resendEmail = email || emailFromUrl
    if (!resendEmail) {
      setError('Please enter your email address first.')
      return
    }
    setIsResending(true)
    setError(null)

    const supabase = createClient()
    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email: resendEmail,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback?next=/dashboard%3Fwelcome%3D1`,
      },
    })

    setIsResending(false)
    if (resendError) {
      setError('Failed to resend verification email. Please try again.')
    } else {
      setSuccess('A new verification email has been sent. Please check your inbox.')
      setOtp(['', '', '', '', '', '', '', ''])
    }
  }

  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-white z-0" />

      <div className="max-w-md mx-auto px-6 relative z-10">
        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 p-10 overflow-hidden">
          <div className="text-center mb-10">
            <span className="text-[#DC143C] font-black uppercase tracking-widest text-xs mb-4 block">
              Security Verification
            </span>
            <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none mb-4">
              Verify Your Account
            </h2>
          </div>

          {error && <AlertBox type="error" message={error} />}
          {success && <AlertBox type="success" message={success} />}

          {/* Email icon */}
          <div className="flex justify-center mb-8">
            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center">
              <svg className="h-12 w-12 text-[#DC143C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
          </div>

          <div className="text-center space-y-4 mb-8">
            <p className="text-gray-600 font-medium leading-relaxed">
              We&apos;ve sent a verification email to:
            </p>
            {(emailFromUrl || email) && (
              <p className="text-[#DC143C] font-black text-lg">{emailFromUrl || email}</p>
            )}
            <p className="text-gray-500 text-sm leading-relaxed">
              Enter the <strong>8-digit code</strong> from the email below, or click the
              <strong> verification link</strong> in the email to activate your account.
            </p>
          </div>

          {/* Email field — shown only if no email in URL */}
          {!emailFromUrl && (
            <div className="mb-6">
              <label htmlFor="email" className="block text-sm font-black text-gray-900 uppercase tracking-wider mb-3">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email" id="email"
                value={email} onChange={e => setEmail(e.target.value)}
                required
                className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:border-[#DC143C] focus:ring-0 transition-colors font-medium bg-gray-50 focus:bg-white"
                placeholder="john@example.com"
              />
            </div>
          )}

          {/* OTP Input */}
          <form onSubmit={handleVerifyOtp}>
            <div className="mb-6">
              <label className="block text-sm font-black text-gray-900 uppercase tracking-wider mb-4 text-center">
                Verification Code
              </label>
              <div className="flex justify-center items-center gap-1.5 sm:gap-2" onPaste={handleOtpPaste}>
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
                      className="w-9 h-11 sm:w-10 sm:h-12 text-center text-lg font-black border-2 border-gray-200 rounded-lg focus:border-[#DC143C] focus:ring-0 transition-colors bg-gray-50 focus:bg-white text-gray-900"
                      aria-label={`Digit ${i + 1}`}
                    />
                    {i === 3 && <div className="w-3 sm:w-4 flex justify-center text-gray-300 font-bold text-lg">-</div>}
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" disabled={isVerifying}
              className="w-full bg-[#DC143C] hover:bg-red-700 text-white font-black text-sm uppercase tracking-widest py-4 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mb-6"
            >
              {isVerifying ? (
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : 'Verify Account'}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 uppercase tracking-widest font-bold">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Magic link instructions */}
          <div className="bg-gray-50 rounded-2xl p-6 mb-8 space-y-3">
            <p className="text-sm font-bold text-gray-700 mb-3">Click the link in your email:</p>
            {[
              'Open your email inbox',
              'Find the email from GYAN',
              'Click the verification link',
              'You\'ll be redirected to your dashboard',
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-6 h-6 bg-[#DC143C] text-white rounded-full flex items-center justify-center flex-shrink-0 text-xs font-black">
                  {i + 1}
                </div>
                <p className="text-gray-600 text-sm font-medium pt-0.5">{step}</p>
              </div>
            ))}
          </div>

          <div className="text-center space-y-3">
            <p className="text-gray-500 font-medium text-sm">
              Didn&apos;t receive the email?{' '}
              <button type="button" onClick={handleResend} disabled={isResending}
                className="text-[#DC143C] font-bold uppercase tracking-widest text-xs hover:underline ml-1 disabled:opacity-50">
                {isResending ? 'Sending...' : 'Resend Email'}
              </button>
            </p>
            <p className="text-gray-400 text-xs mt-3">
              <Link href="/auth/login" className="hover:text-[#DC143C]">Back to Login</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function VerifyAccountPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#DC143C]" /></div>}>
      <VerifyAccountForm />
    </Suspense>
  )
}
