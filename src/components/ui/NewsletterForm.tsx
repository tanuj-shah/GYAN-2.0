'use client'

/**
 * NewsletterForm — Reusable newsletter subscription form.
 * Used in Footer and blog/page.tsx.
 */

import { useState } from 'react'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'

interface Props {
  inputClassName?: string
  buttonClassName?: string
  className?: string
}

export default function NewsletterForm({ className, inputClassName, buttonClassName }: Props) {
  const { user } = useAuthStore()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  // Members only — show login prompt if not authenticated
  if (!user) {
    return (
      <p className={`text-sm text-gray-400 ${className ?? ''}`}>
        <Link href="/auth/login" className="text-primary hover:underline">Log in</Link> to subscribe to the newsletter.
      </p>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      setStatus('error')
      setMessage('Please enter a valid email address.')
      return
    }
    setStatus('loading')
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = await res.json()
      if (data.success) {
        setStatus('success')
        setMessage(data.message)
        setEmail('')
      } else {
        setStatus('error')
        setMessage(data.message || 'Something went wrong. Please try again.')
      }
    } catch {
      setStatus('error')
      setMessage('Network error. Please try again.')
    }
  }

  if (status === 'success') {
    return (
      <p className="text-sm text-green-400 font-medium mt-4">{message}</p>
    )
  }

  return (
    <div className={className}>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="your.email@example.com"
          disabled={status === 'loading'}
          required
          className={inputClassName ?? 'flex-1 px-5 py-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-primary text-sm disabled:opacity-60'}
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className={buttonClassName ?? 'bg-primary hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs px-8 py-4 rounded-2xl transition-all flex-shrink-0 disabled:opacity-60 disabled:cursor-not-allowed'}
        >
          {status === 'loading' ? (
            <svg className="w-4 h-4 animate-spin mx-auto" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : 'Subscribe'}
        </button>
      </form>
      {status === 'error' && (
        <p className="mt-2 text-sm text-red-400 text-center">{message}</p>
      )}
    </div>
  )
}
