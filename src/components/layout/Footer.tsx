'use client'

/**
 * Footer
 * Replaces: includes/footer.php
 * Dark bg, brand column (logo + tagline + social), 2 link columns, newsletter form, copyright.
 */

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'

const EXPLORE_LINKS = [
  { name: 'About Us', href: '/about' },
  { name: 'Programs', href: '/programs' },
  { name: 'Events', href: '/events' },
  { name: 'Gallery', href: '/gallery' },
]

const COMMUNITY_LINKS = [
  { name: 'Community Directory', href: '/directory' },
  { name: 'Blog', href: '/blog' },
  { name: 'Contact', href: '/contact' },
  { name: 'Join GYAN', href: '/auth/register' },
]

export default function Footer() {
  const year = new Date().getFullYear()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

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
            <Link href="/" className="flex items-center gap-2 group">
              <Image src="/img/GYAN_Logo.png" alt="GYAN Logo" width={40} height={40}
                className="h-10 w-auto object-contain brightness-0 invert opacity-80 group-hover:opacity-100 transition-opacity" />
              <span className="font-bold text-2xl tracking-tight text-white transition-colors group-hover:text-[#FF4D6D]"
                style={{ fontFamily: "'Times New Roman', Times, serif" }}>
                GYAN
              </span>
            </Link>
            <p className="text-base text-gray-400 max-w-sm">
              Connecting the brightest Nepali minds globally. Empowering youth, fostering innovation,
              and building a stronger future for Nepal.
            </p>

            {/* Social Icons */}
            <div className="flex space-x-6">
              {/* Telegram */}
              <a href="#" className="text-gray-500 hover:text-white transition-colors transform hover:scale-110">
                <span className="sr-only">Telegram</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                </svg>
              </a>
              {/* Discord */}
              <a href="#" className="text-gray-500 hover:text-white transition-colors transform hover:scale-110">
                <span className="sr-only">Discord</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.086 2.157 2.419 0 1.334-.956 2.42-2.157 2.42zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.086 2.157 2.419 0 1.334-.946 2.42-2.157 2.42z" />
                </svg>
              </a>
              {/* YouTube */}
              <a href="#" className="text-gray-500 hover:text-white transition-colors transform hover:scale-110">
                <span className="sr-only">YouTube</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
          </div>

          {/* ── Link Columns + Newsletter ────────────────────────────── */}
          <div className="mt-12 grid grid-cols-2 gap-8 xl:mt-0 xl:col-span-2">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              {/* Explore */}
              <div>
                <h3 className="text-sm font-semibold text-gray-300 tracking-wider uppercase" style={{ fontFamily: "'Times New Roman', Times, serif" }}>Explore</h3>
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
                <h3 className="text-sm font-semibold text-gray-300 tracking-wider uppercase" style={{ fontFamily: "'Times New Roman', Times, serif" }}>Community</h3>
                <ul className="mt-4 space-y-4">
                  {COMMUNITY_LINKS.map(({ name, href }) => (
                    <li key={name}>
                      <Link href={href} className="text-base text-gray-400 hover:text-white transition-colors">
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Newsletter */}
            <div className="md:grid md:grid-cols-1 md:gap-8">
              <div className="mt-12 xl:mt-0">
                <h3 className="text-sm font-semibold text-gray-300 tracking-wider uppercase" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
                  Join the Alliance Insider
                </h3>
                <p className="mt-4 text-base text-gray-400">
                  Join our newsletter for the latest opportunities and updates.
                </p>
                {status === 'success' ? (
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
                      className="appearance-none min-w-0 w-full bg-gray-800 border border-gray-700 rounded-lg py-2 px-4 text-base text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-[#DC143C] focus:border-[#DC143C] sm:max-w-xs transition-colors disabled:opacity-60"
                    />
                    <div className="rounded-md sm:ml-3 sm:flex-shrink-0">
                      <button type="submit" disabled={status === 'loading'}
                        className="w-full bg-[#DC143C] hover:bg-red-700 flex items-center justify-center border border-transparent rounded-lg px-4 py-2 text-base font-medium text-white focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-[#DC143C] transition-colors shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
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
              &copy; {year} Global Youth Alliance for Nepal. All rights reserved.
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
