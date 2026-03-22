'use client'

/**
 * Register Page
 * Replaces: public/register.php
 * Auth: Supabase signUp() → trigger creates profile row → OTP email sent
 */

import { useState, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { validatePassword } from '@/lib/utils'
import { Toast } from '@/components/ui/Toast'

export default function RegisterPage() {
  const router = useRouter()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const clearError = useCallback(() => setError(null), [])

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

    try {
      const supabase = createClient()

      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback?next=/dashboard%3Fwelcome%3D1`,
        },
      })

      if (signUpError) {
        setError(signUpError.message)
        return
      }

      // Supabase returns no error but empty identities when email is already registered
      if (signUpData.user && signUpData.user.identities?.length === 0) {
        setError('This email is already registered. Please login instead.')
        return
      }

      // Redirect to verify-account with email prefilled
      router.push(`/auth/verify-account?email=${encodeURIComponent(email)}&new=1`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen">
      {/* Error Toast — fixed top-right, does not block fields */}
      <Toast message={error} type="error" onClose={clearError} />

      {/* Hero with mountain + flags */}
      <div className="relative bg-white pt-24 pb-16 md:pb-32 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none hidden md:block select-none overflow-hidden" aria-hidden="true">
          <Image src="/img/flag.webp" alt="" width={256} height={400}
            className="absolute left-0 top-1/2 -translate-y-1/2 w-32 lg:w-64 opacity-50 object-contain" />
          <Image src="/img/flag.webp" alt="" width={256} height={400}
            className="absolute right-0 top-1/2 -translate-y-1/2 w-32 lg:w-64 opacity-40 object-contain scale-x-[-1]" />
        </div>
        <div className="absolute inset-0 z-0 pointer-events-none">
          <Image src="/img/mountain.webp" alt="" fill
            className="object-cover object-top opacity-20 -translate-y-12" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl uppercase tracking-widest">
            Initiate Your Legacy
          </h1>
          <div className="mt-4 flex items-center justify-center space-x-4">
            <div className="h-1 w-12 bg-primary" />
            <p className="text-lg font-medium text-primary/80 uppercase tracking-widest">Member Journey</p>
            <div className="h-1 w-12 bg-primary" />
          </div>
          <p className="mt-8 max-w-2xl mx-auto text-xl text-gray-500 leading-relaxed">
            Step into a curated ecosystem of Nepal&apos;s most influential innovators and professional leaders.
            Your journey starts here.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 md:-mt-20 relative z-20 pb-12 md:pb-32">
        {/* Split card: Why Join (left) + Form (right) */}
        <div className="bg-white rounded-2xl md:rounded-[3rem] shadow-2xl overflow-hidden border border-gray-100 mb-12 md:mb-20">
          <div className="lg:grid lg:grid-cols-2">
            {/* Left: Why Join */}
            <div className="p-6 md:p-20 flex flex-col justify-center">
              <span className="text-primary font-black uppercase tracking-widest text-xs mb-6 block">The Advantage</span>
              <h2 className="text-4xl font-black text-gray-900 mb-8 uppercase tracking-tighter leading-none">
                Why Join the Global Alliance?
              </h2>
              <p className="text-gray-500 text-lg leading-relaxed mb-8 italic">
                &ldquo;The Global Youth Alliance is not just a community; it is a movement dedicated to bridging our
                roots with our global professional potential.&rdquo;
              </p>
              <p className="text-gray-500 text-lg leading-relaxed">
                By connecting with GYAN, you gain direct access to a network of 1,200+ professionals across 45
                countries. We provide the mentorship, resources, and influence needed to drive both your career
                and Nepal&apos;s systemic progress forward.
              </p>
            </div>

            {/* Right: Registration Form */}
            <div className="relative min-h-[400px] lg:min-h-full p-8 md:p-10 flex items-center">
              <div className="w-full">
                <div className="mb-8">
                  <span className="text-primary font-bold uppercase tracking-wider text-xs mb-2 block">Join GYAN</span>
                  <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Create Your Account</h2>
                  <p className="text-gray-600 text-sm">
                    Already a member?{' '}
                    <Link href="/auth/login" className="text-primary font-semibold hover:underline">Sign in here</Link>
                  </p>
                </div>

                <form className="space-y-6" onSubmit={handleSubmit}>
                  {/* Full Name */}
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input id="name" type="text" autoComplete="name" required
                      placeholder="Enter your full name"
                      value={fullName} onChange={e => setFullName(e.target.value)}
                      className="block w-full px-4 py-3 bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm text-gray-900 placeholder-gray-400"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input id="email" type="email" autoComplete="email" required
                      placeholder="your.email@example.com"
                      value={email} onChange={e => setEmail(e.target.value)}
                      className="block w-full px-4 py-3 bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm text-gray-900 placeholder-gray-400"
                    />
                    <p className="text-xs text-gray-500 mt-1">One account per email address allowed</p>
                  </div>

                  {/* Password */}
                  <div>
                    <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <input id="password" type="password" required
                      placeholder="Create a strong password"
                      value={password} onChange={e => setPassword(e.target.value)}
                      className="block w-full px-4 py-3 bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm text-gray-900 placeholder-gray-400"
                    />
                    {password.length > 0 && (
                      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
                        {[
                          { label: '8+ characters',     met: password.length >= 8 },
                          { label: '1 uppercase letter', met: /[A-Z]/.test(password) },
                          { label: '1 number',           met: /[0-9]/.test(password) },
                          { label: '1 lowercase letter', met: /[a-z]/.test(password) },
                        ].map(({ label, met }) => (
                          <span key={label} className={`flex items-center gap-1 text-xs font-medium transition-colors ${met ? 'text-green-600' : 'text-gray-400'}`}>
                            <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              {met
                                ? <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                : <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />}
                            </svg>
                            {label}
                          </span>
                        ))}
                      </div>
                    )}
                    {password.length === 0 && (
                      <p className="text-xs text-gray-400 mt-1">Must have 8+ chars, uppercase, lowercase &amp; number</p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label htmlFor="password_confirm" className="block text-sm font-semibold text-gray-700 mb-2">
                      Confirm Password <span className="text-red-500">*</span>
                    </label>
                    <input id="password_confirm" type="password" required
                      placeholder="Confirm your password"
                      value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)}
                      className="block w-full px-4 py-3 bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm text-gray-900 placeholder-gray-400"
                    />
                  </div>

                  {/* Submit */}
                  <div className="pt-4">
                    <button type="submit" disabled={isLoading}
                      className="w-full flex justify-center items-center gap-2 py-3.5 px-6 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-primary hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                          Create My Account
                        </>
                      )}
                    </button>
                  </div>

                  <div className="pt-2 text-center">
                    <p className="text-xs text-gray-500">
                      By signing up, you agree to our{' '}
                      <a href="/terms" target="_blank" className="text-primary hover:underline">Terms</a>{' '}
                      and{' '}
                      <a href="/privacy" target="_blank" className="text-primary hover:underline">Privacy Policy</a>
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* GYAN Philosophy Cards */}
        <div className="grid md:grid-cols-3 gap-10 mb-20 relative z-10">
          {[
            {
              label: 'Connect',
              color: 'primary',
              borderColor: '#8B0000',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
              ),
              iconColor: '#DC143C',
              text: 'Bridging the gap between global Nepali youth to foster collaboration, share resources, and build a powerful, united network.',
            },
            {
              label: 'Inspire',
              borderColor: '#8B0000',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
              ),
              iconColor: '#003893',
              text: 'Empowering the next generation through visionary mentorship and professional guidance from established global leaders.',
            },
            {
              label: 'Impact',
              borderColor: '#8B0000',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307L20.25 7.5M20.25 7.5H15.75M20.25 7.5v4.5" />
              ),
              iconColor: '#D4AF37',
              text: 'Driving tangible national development through innovative projects, community partnership, and collective youth action.',
            },
          ].map(({ label, borderColor, icon, iconColor, text }) => (
            <div key={label}
              className="bg-white p-6 md:p-12 rounded-2xl md:rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all duration-500 group"
              style={{ border: `3px solid ${borderColor}` }}
            >
              <div className="w-16 h-16 bg-white border border-gray-100 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-all duration-500"
                style={{ color: iconColor }}>
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  {icon}
                </svg>
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-6 uppercase tracking-tight">{label}</h3>
              <p className="text-gray-500 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>

        {/* Strategic Alliances */}
        <div className="mt-16 md:mt-32 bg-gray-100/50 backdrop-blur-md rounded-2xl md:rounded-[3rem] p-6 md:p-24 border border-gray-100 text-center">
          <h2 className="text-xl md:text-2xl font-black text-gray-900 uppercase tracking-widest mb-8 md:mb-12">
            Trusted Strategic Alliances
          </h2>
          <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-12 md:gap-20 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-700">
            {['IRD Nepal', 'Youth Council', 'National Hub', 'Gov Relations'].map(name => (
              <span key={name} className="text-lg sm:text-2xl md:text-3xl font-black text-gray-900 tracking-tighter uppercase whitespace-nowrap">
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
