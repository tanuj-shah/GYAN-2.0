'use client'

/**
 * AdminSidebar — Sticky left sidebar for all admin pages.
 * Royal blue (#003893) accent to distinguish from user DashboardSidebar (crimson).
 */

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { AuthUser } from '@/types'

interface AdminSidebarProps {
  user: AuthUser | null
}

const NAV_ITEMS = [
  {
    label: 'Overview',
    href: '/admin',
    exact: true,
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    ),
  },
  {
    label: 'Users',
    href: '/admin/users',
    exact: false,
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    ),
  },
  {
    label: 'Events',
    href: '/admin/events',
    exact: false,
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    ),
  },
  {
    label: 'Gallery',
    href: '/admin/gallery',
    exact: false,
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    ),
  },
  {
    label: 'Blog Review',
    href: '/admin/blogs',
    exact: false,
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    ),
  },
  {
    label: 'Messages',
    href: '/admin/messages',
    exact: false,
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    ),
  },
  {
    label: 'Vision 2035',
    href: '/admin/vision',
    exact: false,
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    ),
  },
]

export default function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'A'

  return (
    <>
      {/* ── Mobile Top Nav — visible below lg ─────────────────────────── */}
      <div className="lg:hidden bg-white border-b border-gray-100 sticky top-[95px] z-20">
        {/* Admin badge + user row */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-50 bg-secondary/5">
          <span className="text-[10px] font-black bg-secondary text-white px-2 py-0.5 rounded-full uppercase tracking-widest flex-shrink-0">
            Admin
          </span>
          <p className="font-bold text-gray-900 text-sm truncate flex-1">
            {user?.full_name ?? 'Admin'}
          </p>
          <Link href="/dashboard" className="text-gray-400 hover:text-gray-600 p-1" aria-label="My Dashboard">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </Link>
          <button onClick={handleLogout} className="text-gray-400 hover:text-primary p-1" aria-label="Sign out">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
        {/* Scrollable nav tabs */}
        <nav className="flex overflow-x-auto no-scrollbar px-2 py-2 gap-1">
          {NAV_ITEMS.map(({ label, href, exact, icon }) => {
            const isActive = exact
              ? pathname === href
              : pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex-shrink-0 ${
                  isActive
                    ? 'bg-secondary text-white shadow-sm'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {icon}
                </svg>
                {label}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* ── Desktop Sidebar — visible at lg+ ──────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-72 min-h-screen bg-white border-r border-gray-100 sticky top-0 h-screen overflow-y-auto">
        {/* Admin badge + User Card */}
        <div className="p-6 border-b border-gray-100 bg-secondary/5">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-[10px] font-black bg-secondary text-white px-2 py-0.5 rounded-full uppercase tracking-widest">
              Admin Panel
            </span>
          </div>
          <div className="flex items-center gap-4">
            {user?.photo_url ? (
              <Image
                src={user.photo_url}
                alt={user.full_name}
                width={52}
                height={52}
                className="w-[52px] h-[52px] rounded-2xl object-cover ring-2 ring-secondary/20"
              />
            ) : (
              <div className="w-[52px] h-[52px] rounded-2xl bg-gradient-to-br from-secondary to-navy flex items-center justify-center text-white font-black text-lg flex-shrink-0">
                {initials}
              </div>
            )}
            <div className="min-w-0">
              <p className="font-black text-gray-900 text-sm truncate leading-tight">
                {user?.full_name ?? 'Admin'}
              </p>
              <p className="text-xs text-gray-400 truncate mt-0.5">
                {user?.email ?? ''}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map(({ label, href, exact, icon }) => {
            const isActive = exact
              ? pathname === href
              : pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-secondary text-white shadow-[0_4px_12px_rgba(0,56,147,0.3)]'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {icon}
                </svg>
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-gray-100 space-y-2">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-gray-400 hover:bg-gray-50 hover:text-gray-700 transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            My Dashboard
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-gray-400 hover:bg-red-50 hover:text-primary transition-all text-left"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>
    </>
  )
}
