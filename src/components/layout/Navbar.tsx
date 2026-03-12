'use client'

/**
 * Navbar — 2-tier header
 * Replaces: includes/header.php (nav section only)
 *
 * Tier 1: Top utility bar (Royal Blue #003893)
 *   - Nepali date calculator (client-side JS)
 *   - Email address
 * Tier 2: Main navigation bar (white)
 *   - GYAN logo (left)
 *   - Nav links center (Home, About, Events, Community, Gallery, Blog, Contact)
 *   - Auth buttons right (Dashboard + Logout | Login + Join GYAN) + Donate
 *   - Mobile: Hamburger → slide-in right drawer
 */

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import NepaliDate from 'nepali-date-converter'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'
import NotificationBell from '@/components/dashboard/NotificationBell'

function getNepaliDate(): string {
  try {
    const nepDate = new NepaliDate(new Date())
    return `${nepDate.format('MMMM DD, YYYY')} BS`
  } catch {
    return 'B.S. Date'
  }
}

const NAV_LINKS = [
  { name: 'Home', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Events', href: '/events' },
  { name: 'Community', href: '/directory' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Blog', href: '/blog' },
  { name: 'Contact', href: '/contact' },
]

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthStore()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [nepaliDate, setNepaliDate] = useState('Loading...')

  useEffect(() => {
    setNepaliDate(getNepaliDate())
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    logout()
    router.push('/')
    router.refresh()
  }

  return (
    <>
      <header className="w-full z-50 fixed top-0 transition-transform duration-300 font-sans" id="main-header">

        {/* ── TIER 1: Top Utility Bar ─────────────────────────────────── */}
        <div className="bg-[#003893] text-white h-[35px] border-b border-white/10 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
            <div className="flex justify-between items-center h-full text-xs font-bold uppercase tracking-wider">
              {/* Left: Nepali date + Global Hub */}
              <div className="flex items-center space-x-4">
                <span className="flex items-center">
                  <svg className="w-3.5 h-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Nepali Date: <span className="ml-1">{nepaliDate}</span>
                </span>
                <span className="hidden md:flex items-center">
                  <svg className="w-3.5 h-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Global Youth Hub
                </span>
              </div>
              {/* Right: Email + Connect */}
              <div className="flex items-center space-x-4">
                <a href="mailto:gyan@ird.com.np" className="hover:text-red-300 transition-colors">
                  gyan@ird.com.np
                </a>
                <span className="hidden sm:inline">|</span>
                <a href="tel:+977" className="hidden sm:inline hover:text-red-300 transition-colors">Connect Globally</a>
              </div>
            </div>
          </div>
        </div>

        {/* ── TIER 2: Main Navigation Bar ─────────────────────────────── */}
        <div className="bg-white h-[60px] lg:h-[80px] border-b border-gray-200 shadow-[0_2px_8px_rgba(0,0,0,0.05)] relative">
          <div className="w-full px-[30px] h-full">
            <div className="flex justify-between items-center h-full">

              {/* Logo */}
              <Link href="/" className="flex items-center group flex-shrink-0">
                <Image src="/img/GYAN_Logo.png" alt="GYAN Logo" width={70} height={70}
                  className="h-[40px] lg:h-[70px] w-auto object-contain" />
                <div className="ml-[15px] flex flex-col justify-center">
                  <span className="font-bold text-[18px] lg:text-[24px] text-[#DC143C] leading-none tracking-tight group-hover:opacity-90 transition-opacity"
                    style={{ fontFamily: "'Times New Roman', Times, serif" }}>
                    GYAN
                  </span>
                  <span className="font-bold text-[10px] lg:text-[13px] text-[#7F8C8D] leading-tight hidden sm:block"
                    style={{ fontFamily: "'Times New Roman', Times, serif" }}>
                    Global Youth Alliance for Nepal
                  </span>
                </div>
              </Link>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 text-gray-600 hover:text-[#DC143C] focus:outline-none"
                aria-label="Toggle Navigation"
              >
                {mobileOpen ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>

              {/* Desktop Nav Links */}
              <nav className="hidden lg:flex items-center space-x-[28px] justify-center flex-1 mx-4">
                {NAV_LINKS.map(({ name, href }) => {
                  const isActive = pathname === href || (href !== '/' && pathname.startsWith(href))
                  return (
                    <Link key={name} href={href}
                      className={`text-[15px] font-bold relative group py-2 transition-all duration-300 ${isActive ? 'text-[#4169E1]' : 'text-[#2C3E50] hover:text-[#4169E1]'}`}
                      style={{ fontFamily: "'Times New Roman', Times, serif" }}
                    >
                      {name}
                      <span className={`absolute bottom-0 left-0 h-[3px] bg-[#4169E1] transition-all duration-300 ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}`} />
                    </Link>
                  )
                })}
              </nav>

              {/* Desktop Action Buttons */}
              <div className="hidden lg:flex items-center space-x-[12px]">
                {user ? (
                  <>
                    <NotificationBell />
                    <Link href="/dashboard"
                      className="inline-flex items-center text-[14px] font-bold text-[#2C3E50] hover:text-[#4169E1] transition-colors"
                      style={{ fontFamily: "'Times New Roman', Times, serif" }}
                    >
                      <svg className="w-[18px] h-[18px] mr-[6px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Dashboard
                    </Link>
                    {user.role === 'admin' && (
                      <Link href="/admin"
                        className="inline-flex items-center text-[14px] font-bold text-[#003893] hover:text-[#4169E1] transition-colors"
                        style={{ fontFamily: "'Times New Roman', Times, serif" }}
                      >
                        <svg className="w-[18px] h-[18px] mr-[6px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Admin Panel
                      </Link>
                    )}
                    <button onClick={handleLogout}
                      className="inline-flex items-center text-[14px] font-bold text-[#DC143C] hover:text-red-700 transition-colors"
                      style={{ fontFamily: "'Times New Roman', Times, serif" }}
                    >
                      <svg className="w-[18px] h-[18px] mr-[6px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                      </svg>
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/auth/login"
                      className="inline-flex items-center text-[14px] font-bold text-[#2C3E50] hover:text-[#4169E1] transition-colors"
                      style={{ fontFamily: "'Times New Roman', Times, serif" }}
                    >
                      <svg className="w-[18px] h-[18px] mr-[6px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                      </svg>
                      Log in
                    </Link>
                    <Link href="/auth/register"
                      className="bg-[#4169E1] hover:bg-[#2e55c6] text-white font-bold text-[14px] px-[24px] py-[10px] rounded-full transition-all duration-300 transform hover:-translate-y-[2px] hover:shadow-[0_4px_12px_rgba(65,105,225,0.3)]"
                      style={{ fontFamily: "'Times New Roman', Times, serif" }}
                    >
                      Join GYAN
                    </Link>
                  </>
                )}
                {/* Donate button — always visible */}
                <Link href="/donate"
                  className="bg-[#d62828] text-white hover:bg-[#b52222] font-bold text-[14px] px-[20px] py-[8px] rounded-full transition-all duration-300 flex items-center"
                  style={{ fontFamily: "'Times New Roman', Times, serif" }}
                >
                  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  Support
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Header spacer */}
      <div className="h-[95px] lg:h-[115px]" />

      {/* ── Mobile Drawer ─────────────────────────────────────────────── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          {/* Drawer */}
          <nav className="fixed top-0 right-0 bottom-0 w-[80%] max-w-sm bg-white shadow-2xl flex flex-col h-full overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <span className="font-bold text-xl text-[#DC143C]">Menu</span>
              <button onClick={() => setMobileOpen(false)} className="text-gray-500 hover:text-red-500 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 px-6 py-4 space-y-1 overflow-y-auto">
              {NAV_LINKS.map(({ name, href }) => {
                const isActive = pathname === href || (href !== '/' && pathname.startsWith(href))
                return (
                  <Link key={name} href={href}
                    className={`block text-lg font-bold py-3 border-b border-gray-100 transition-colors ${isActive ? 'text-[#DC143C]' : 'text-gray-800 hover:text-[#DC143C]'}`}
                  >
                    {name}
                  </Link>
                )
              })}

              <div className="pt-6 space-y-4">
                {user ? (
                  <>
                    <div className="flex items-center gap-3">
                      <NotificationBell />
                      <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Notifications</span>
                    </div>
                    <Link href="/dashboard"
                      className="flex items-center text-lg font-bold text-gray-800 hover:text-[#DC143C] transition-colors"
                    >
                      <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Dashboard
                    </Link>
                    {user.role === 'admin' && (
                      <Link href="/admin"
                        className="flex items-center text-lg font-bold text-[#003893] hover:text-[#DC143C] transition-colors"
                      >
                        <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Admin Panel
                      </Link>
                    )}
                    <button onClick={handleLogout}
                      className="flex items-center text-lg font-bold text-red-600 hover:text-red-700 transition-colors w-full"
                    >
                      <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                      </svg>
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/auth/login"
                      className="flex items-center text-lg font-bold text-gray-800 hover:text-[#DC143C] transition-colors"
                    >
                      <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                      </svg>
                      Log in
                    </Link>
                    <Link href="/auth/register"
                      className="block w-full text-center bg-[#DC143C] hover:bg-red-700 text-white font-bold text-lg px-6 py-3 rounded-xl transition-all shadow-lg"
                    >
                      Join GYAN
                    </Link>
                  </>
                )}
                <Link href="/donate"
                  className="w-full text-center bg-[#d62828] hover:bg-[#b52222] text-white font-bold text-lg px-6 py-3 rounded-xl transition-all shadow-lg flex items-center justify-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  Support Us
                </Link>
              </div>
            </div>

            {/* Drawer bottom CTA */}
            <div className="p-6 bg-gray-50 space-y-3 border-t border-gray-200">
              {user ? (
                <>
                  <Link href="/dashboard"
                    className="flex items-center justify-center w-full py-3 px-4 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    Dashboard
                  </Link>
                  <button onClick={handleLogout}
                    className="flex items-center justify-center w-full py-3 px-4 rounded-xl border border-[#DC143C] text-[#DC143C] font-bold hover:bg-[#DC143C] hover:text-white transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/auth/login"
                    className="flex items-center justify-center w-full py-3 px-4 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    Log in
                  </Link>
                  <Link href="/auth/register"
                    className="flex items-center justify-center w-full py-3 px-4 rounded-xl bg-[#DC143C] text-white font-bold shadow-lg hover:bg-red-700 transition-colors"
                  >
                    Join GYAN
                  </Link>
                </>
              )}
              <Link href="/donate"
                className="flex items-center justify-center w-full py-3 px-4 rounded-xl bg-[#d62828] text-white font-bold hover:bg-[#b52222] transition-colors"
              >
                Support Us
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  )
}
