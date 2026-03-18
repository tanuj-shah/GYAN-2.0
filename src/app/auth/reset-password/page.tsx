'use client'

/**
 * Reset Password Page
 * Replaces: public/reset-password.php
 * Auth: Supabase updateUser({ password }) — called after user clicks reset link in email.
 * Supabase automatically sets the session when user lands on this page via the magic link.
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { validatePassword } from '@/lib/utils'

export default function ResetPasswordPage() {
  const router = useRouter()

  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password !== passwordConfirm) {
      setError('Passwords do not match.')
      return
    }
    const passwordError = validatePassword(password)
    if (passwordError) {
      setError(passwordError)
      return
    }

    setIsLoading(true)
    const supabase = createClient()

    const { error: updateError } = await supabase.auth.updateUser({ password })

    setIsLoading(false)

    if (updateError) {
      setError('Failed to update password. The reset link may have expired. Please request a new one.')
      return
    }

    // Sign out and redirect to login with success message
    await supabase.auth.signOut()
    router.push('/auth/login?reset=success')
  }

  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-white z-0" />

      <div className="max-w-md mx-auto px-6 relative z-10">
        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 p-10 overflow-hidden">
          <div className="text-center mb-10">
            <span className="text-primary font-black uppercase tracking-widest text-xs mb-4 block">
              Securing Your Account
            </span>
            <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none mb-4">
              New Password
            </h2>
            <p className="text-gray-500 font-medium">Create a strong password for your account.</p>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg">
              <p className="text-sm text-red-700 font-medium">{error}</p>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* New Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-black text-gray-900 uppercase tracking-wider mb-3">
                New Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password" id="password" required
                value={password} onChange={e => setPassword(e.target.value)}
                className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:border-primary focus:ring-0 transition-colors font-medium bg-gray-50 focus:bg-white"
                placeholder="Create a strong password"
              />
              <p className="text-xs text-gray-500 mt-2">Minimum 8 characters</p>
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="password_confirm" className="block text-sm font-black text-gray-900 uppercase tracking-wider mb-3">
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password" id="password_confirm" required
                value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)}
                className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:border-primary focus:ring-0 transition-colors font-medium bg-gray-50 focus:bg-white"
                placeholder="Confirm your password"
              />
            </div>

            {/* Password strength indicator */}
            {password && (
              <div className="space-y-1">
                <p className="text-xs text-gray-500 font-medium">Password strength:</p>
                <div className="flex gap-1">
                  {[...Array(4)].map((_, i) => {
                    let strength = 0
                    if (password.length >= 8) strength++
                    if (/[A-Z]/.test(password)) strength++
                    if (/[0-9]/.test(password)) strength++
                    if (/[^A-Za-z0-9]/.test(password)) strength++
                    const colors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-400']
                    return (
                      <div key={i} className={`h-1.5 flex-1 rounded-full ${i < strength ? colors[strength - 1] : 'bg-gray-200'} transition-colors`} />
                    )
                  })}
                </div>
              </div>
            )}

            <div className="pt-4">
              <button type="submit" disabled={isLoading}
                className="w-full bg-primary hover:bg-red-700 text-white font-black text-sm uppercase tracking-widest py-4 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : 'Reset Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
