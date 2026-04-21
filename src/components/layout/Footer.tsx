'use client'

/**
 * Footer
 * Replaces: includes/footer.php
 * Dark bg, brand column (logo + tagline + social), 2 link columns, newsletter form, copyright.
 */

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useAuthStore } from '@/store/authStore'

const EXPLORE_LINKS = [
  { name: 'About Us', href: '/about' },
  { name: 'Events', href: '/events' },
  { name: 'Gallery', href: '/gallery' },
]

const COMMUNITY_LINKS = [
  { name: 'Community', href: '/directory' },
  { name: 'Blog', href: '/blog' },
  { name: 'Contact', href: '/contact' },
  { name: 'Join GYAN', href: '/auth/register', highlight: true },
]

const SOCIAL_LINKS = {
  facebook: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK || 'https://facebook.com',
  instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || 'https://instagram.com',
  linkedin: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN || 'https://linkedin.com',
}

export default function Footer() {
  const { user } = useAuthStore()
  const year = new Date().getFullYear()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  // Auto-dismiss newsletter success message after 5 seconds
  useEffect(() => {
    if (status === 'success') {
      const timer = setTimeout(() => setStatus('idle'), 5000)
      return () => clearTimeout(timer)
    }
  }, [status])

  async function handleNewsletter(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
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

  return (
    <footer className="bg-gray-900 text-gray-400 font-sans border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">

          {/* ── Brand Column ────────────────────────────────────────── */}
          <div className="space-y-8 xl:col-span-1">
            <Link href="/" className="flex items-center gap-2 group" aria-label="GYAN — Global Youth Alliance for Nepal Homepage">
              <Image src="/img/GYAN_Logo.png" alt="GYAN — Global Youth Alliance for Nepal Logo" width={40} height={40}
                className="h-10 w-auto object-contain brightness-0 invert opacity-80 group-hover:opacity-100 transition-opacity" />
              <span className="font-heading font-bold text-2xl tracking-tight text-white transition-colors group-hover:text-primary-light">
                GYAN
              </span>
            </Link>
            <p className="text-sm text-gray-500 font-medium">
              <abbr title="Global Youth Alliance for Nepal" className="no-underline">GYAN</abbr> stands for <strong className="text-gray-300">Global Youth Alliance for Nepal</strong>.
            </p>
            <p className="text-base text-gray-400 max-w-sm">
              Connecting the brightest Nepali minds globally. Empowering youth, fostering innovation,
              and building a stronger future for Nepal.
            </p>

            {/* Social Icons */}
            <div className="flex space-x-6">
              {/* Facebook */}
              <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" aria-label="Visit GYAN on Facebook" className="text-gray-500 hover:text-white transition-colors transform hover:scale-110">
                <span className="sr-only">Facebook</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              {/* Instagram */}
              <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label="Visit GYAN on Instagram" className="text-gray-500 hover:text-white transition-colors transform hover:scale-110">
                <span className="sr-only">Instagram</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </a>
              {/* LinkedIn */}
              <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Visit GYAN on LinkedIn" className="text-gray-500 hover:text-white transition-colors transform hover:scale-110">
                <span className="sr-only">LinkedIn</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
            </div>
          </div>

          {/* ── Link Columns + Newsletter ────────────────────────────── */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-8 xl:mt-0 xl:col-span-2">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              {/* Explore */}
              <div>
                <h3 className="font-heading text-sm font-semibold text-gray-300 tracking-wider uppercase">Explore</h3>
                <ul className="mt-4 space-y-4">
                  {EXPLORE_LINKS.map(({ name, href }) => (
                    <li key={name}>
                      <Link href={href} className="text-base text-gray-400 hover:text-white transition-colors">
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              {/* Community */}
              <div className="mt-12 md:mt-0">
                <h3 className="font-heading text-sm font-semibold text-gray-300 tracking-wider uppercase">Community</h3>
                <ul className="mt-4 space-y-4">
                  {COMMUNITY_LINKS.map(({ name, href, highlight }) => (
                    <li key={name}>
                      {highlight ? (
                        <Link href={href} className="inline-block text-base font-semibold text-white bg-primary hover:bg-red-700 px-4 py-1.5 rounded-lg transition-colors">
                          {name}
                        </Link>
                      ) : (
                        <Link href={href} className="text-base text-gray-400 hover:text-white transition-colors">
                          {name}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Newsletter */}
            <div className="md:grid md:grid-cols-1 md:gap-8">
              <div className="mt-12 xl:mt-0">
                <h3 className="font-heading text-sm font-semibold text-gray-300 tracking-wider uppercase">
                  Join the Alliance Insider
                </h3>
                <p className="mt-4 text-base text-gray-400">
                  Join our newsletter for the latest opportunities and updates.
                </p>
                {!user ? (
                  <p className="mt-4 text-sm text-gray-400">
                    <Link href="/auth/login" className="text-primary hover:underline">Log in</Link> to subscribe to the newsletter.
                  </p>
                ) : status === 'success' ? (
                  <p className="mt-4 text-sm text-green-400 font-medium">{message}</p>
                ) : (
                  <form className="mt-4 flex flex-col sm:flex-row sm:max-w-md gap-3 sm:gap-0" onSubmit={handleNewsletter}>
                    <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                    <input
                      type="email" id="newsletter-email" autoComplete="email" required
                      placeholder="Enter your email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      disabled={status === 'loading'}
                      className="appearance-none min-w-0 w-full bg-gray-800 border border-gray-700 rounded-lg py-2 px-4 text-base text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-primary focus:border-primary sm:max-w-xs transition-colors disabled:opacity-60"
                    />
                    <div className="rounded-md sm:ml-3 sm:flex-shrink-0">
                      <button type="submit" disabled={status === 'loading'}
                        className="w-full bg-primary hover:bg-red-700 flex items-center justify-center border border-transparent rounded-lg px-4 py-2 text-base font-medium text-white focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-primary transition-colors shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {status === 'loading' ? (
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        ) : 'Subscribe'}
                      </button>
                    </div>
                  </form>
                )}
                {status === 'error' && (
                  <p className="mt-2 text-sm text-red-400">{message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-base text-gray-500">
              &copy; {year} <strong className="font-semibold text-gray-400">GYAN</strong> — Global Youth Alliance for Nepal. All rights reserved.
            </p>
            <div className="flex space-x-6 text-sm text-gray-500">
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
