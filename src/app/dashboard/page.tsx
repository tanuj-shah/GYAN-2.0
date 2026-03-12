/**
 * Dashboard Page — GYAN 2.0
 * Replaces: public/dashboard.php
 * Server Component: fetches all user data. Client sub-components for notifications + greeting.
 */

import { createClient } from '@/lib/supabase/server'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'
import NotificationBell from '@/components/dashboard/NotificationBell'
import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { calculateProfileStrength, formatDate, timeAgo } from '@/lib/utils'
import type { Metadata } from 'next'
import type { Profile, VisionProposal, Blog, AuthUser } from '@/types'

export const metadata: Metadata = {
  title: 'Dashboard — GYAN',
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

function getPriorityBadge(priority: string) {
  const map: Record<string, string> = {
    High: 'bg-red-100 text-red-700',
    Medium: 'bg-amber-100 text-amber-700',
    Low: 'bg-green-100 text-green-700',
  }
  return map[priority] ?? 'bg-gray-100 text-gray-600'
}

function getStatusBadge(status: string) {
  const map: Record<string, string> = {
    Submitted: 'bg-blue-100 text-blue-700',
    'Under review': 'bg-purple-100 text-purple-700',
    Rejected: 'bg-red-100 text-red-700',
    'Check Your Mail': 'bg-green-100 text-green-700',
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  }
  return map[status] ?? 'bg-gray-100 text-gray-600'
}

interface Milestone {
  label: string
  date: string
  icon: 'flag' | 'pen' | 'lightbulb' | 'star'
  description: string
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [
    profileRes,
    blogCountRes,
    proposalsRes,
    blogsRes,
    firstBlogRes,
    firstProposalRes,
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('user_id', user.id).single(),
    supabase.from('blogs').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('vision_proposals').select('*').eq('user_id', user.id).order('submitted_at', { ascending: false }).limit(5),
    supabase.from('blogs').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5),
    supabase.from('blogs').select('created_at').eq('user_id', user.id).eq('status', 'approved').order('created_at', { ascending: true }).limit(1),
    supabase.from('vision_proposals').select('submitted_at').eq('user_id', user.id).order('submitted_at', { ascending: true }).limit(1),
  ])

  const profile = profileRes.data as Profile | null
  const blogCount = blogCountRes.count ?? 0
  const proposals = (proposalsRes.data ?? []) as VisionProposal[]
  const blogs = (blogsRes.data ?? []) as Blog[]
  const firstBlog = firstBlogRes.data?.[0] ?? null
  const firstProposal = firstProposalRes.data?.[0] ?? null

  const profileStrength = profile ? calculateProfileStrength(profile) : 0

  // Build auth user for sidebar
  const authUser: AuthUser = {
    id: user.id,
    email: user.email ?? '',
    role: profile?.role ?? 'user',
    status: profile?.status ?? 'active',
    full_name: profile?.full_name ?? 'GYAN Member',
    photo_url: profile?.photo_url ?? null,
  }

  // Build milestones
  const milestones: Milestone[] = []
  if (profile?.created_at) {
    milestones.push({ label: 'Joined GYAN Alliance', date: profile.created_at, icon: 'flag', description: 'Welcome to the global network' })
  }
  if (firstBlog) {
    milestones.push({ label: 'First Story Published', date: firstBlog.created_at, icon: 'pen', description: 'Your voice reached the community' })
  }
  if (firstProposal) {
    milestones.push({ label: 'First Vision Submitted', date: firstProposal.submitted_at, icon: 'lightbulb', description: 'Contributing to Nepal\'s future' })
  }
  if (profileStrength >= 100) {
    milestones.push({ label: 'Elite Profile Achieved', date: profile?.updated_at ?? '', icon: 'star', description: '100% profile strength unlocked' })
  }
  milestones.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const MILESTONE_ICONS = {
    flag: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />,
    pen: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />,
    lightbulb: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />,
    star: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />,
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <DashboardSidebar user={authUser} />

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-6 md:p-10">

        {/* ── Header ──────────────────────────────────────────── */}
        <div className="flex items-start justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">
              {getGreeting()},
            </p>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tighter">
              {profile?.full_name ?? 'Member'}
            </h1>
            {profile?.profession && (
              <p className="text-[#DC143C] font-bold text-sm mt-1 uppercase tracking-wide">{profile.profession}</p>
            )}
          </div>
          <NotificationBell />
        </div>

        {/* ── Stats Grid ──────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Profile Strength */}
          <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Profile Strength</p>
                <p className="text-4xl font-black text-gray-900 mt-1">{profileStrength}%</p>
              </div>
              <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-[#DC143C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#DC143C] to-[#8B0000] rounded-full transition-all"
                style={{ width: `${profileStrength}%` }}
              />
            </div>
            {profileStrength < 100 && (
              <Link href="/edit-profile" className="text-xs text-[#DC143C] font-bold mt-3 block hover:underline">
                Complete your profile →
              </Link>
            )}
          </div>

          {/* Insights Shared */}
          <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Insights Shared</p>
                <p className="text-4xl font-black text-gray-900 mt-1">{blogCount}</p>
                <p className="text-xs text-gray-400 mt-1">Blog posts submitted</p>
              </div>
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-[#003893]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            </div>
            <Link href="/blog/create" className="text-xs text-[#003893] font-bold mt-3 block hover:underline">
              Write a new story →
            </Link>
          </div>

          {/* Alliance Status */}
          <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Alliance Status</p>
                <p className="text-4xl font-black text-green-600 mt-1">Active</p>
                <p className="text-xs text-gray-400 mt-1">Member in good standing</p>
              </div>
              <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>
            {profile?.country && (
              <p className="text-xs text-gray-400 mt-3">
                <span className="font-bold">Location:</span> {profile.country}
              </p>
            )}
          </div>
        </div>

        {/* ── Vision 2035 Promo ────────────────────────────────── */}
        <div className="bg-gray-900 rounded-[2rem] p-8 mb-10 flex flex-col md:flex-row items-center gap-6">
          <Image src="/img/Vision_2035_logo.png" alt="Vision 2035" width={200} height={200} quality={95} className="h-20 w-auto object-contain flex-shrink-0" />
          <div className="text-center md:text-left flex-1">
            <h3 className="text-xl font-black text-white uppercase tracking-tight mb-1">Vision 2035</h3>
            <p className="text-gray-300 text-sm">Submit your proposals for Nepal&apos;s future. Your ideas reach policymakers directly.</p>
          </div>
          <Link
            href="/vision-2035"
            className="bg-[#DC143C] hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs px-8 py-4 rounded-2xl shadow-lg transition-all flex-shrink-0"
          >
            Contribute Now
          </Link>
        </div>

        {/* ── Proposals + Editorial Works Grid ──────────────────── */}
        <div className="grid lg:grid-cols-2 gap-8 mb-10">

          {/* Recent Proposals */}
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-50">
              <h2 className="font-black text-gray-900 text-sm uppercase tracking-widest">Vision Proposals</h2>
              <Link href="/vision-2035" className="text-xs font-bold text-[#DC143C] hover:underline">View All</Link>
            </div>
            {proposals.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {proposals.map(p => (
                  <div key={p.id} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">{p.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{timeAgo(p.submitted_at)}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider ${getPriorityBadge(p.priority)}`}>
                        {p.priority}
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider ${getStatusBadge(p.status)}`}>
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-6 py-12 text-center">
                <div className="w-12 h-12 mx-auto bg-gray-50 rounded-2xl flex items-center justify-center mb-3">
                  <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <p className="text-sm text-gray-400 mb-3">No proposals yet.</p>
                <Link href="/vision-2035" className="text-xs font-black text-[#DC143C] uppercase tracking-widest hover:underline">
                  Submit Your First Proposal
                </Link>
              </div>
            )}
          </div>

          {/* Editorial Works */}
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-50">
              <h2 className="font-black text-gray-900 text-sm uppercase tracking-widest">Editorial Works</h2>
              <Link href="/blog/create" className="text-xs font-bold text-[#003893] hover:underline">Submit New</Link>
            </div>
            {blogs.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {blogs.map(b => (
                  <div key={b.id} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">{b.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{formatDate(b.created_at)}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider flex-shrink-0 ${getStatusBadge(b.status)}`}>
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-6 py-12 text-center">
                <div className="w-12 h-12 mx-auto bg-gray-50 rounded-2xl flex items-center justify-center mb-3">
                  <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <p className="text-sm text-gray-400 mb-3">No stories published yet.</p>
                <Link href="/blog/create" className="text-xs font-black text-[#003893] uppercase tracking-widest hover:underline">
                  Write Your First Story
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* ── Global Journey Timeline ──────────────────────────── */}
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 md:p-8">
          <h2 className="font-black text-gray-900 text-sm uppercase tracking-widest mb-8">Global Journey</h2>
          <div className="space-y-0">
            {/* Current session — always first */}
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 bg-[#DC143C] rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="w-3 h-3 bg-white rounded-full animate-pulse" />
                </div>
                {milestones.length > 0 && <div className="w-0.5 flex-1 bg-gray-100 mt-2" />}
              </div>
              <div className="pb-8">
                <p className="font-black text-gray-900 text-sm">Live Session</p>
                <p className="text-xs text-gray-400 mt-0.5">Active now — making your mark</p>
              </div>
            </div>

            {milestones.map((m, idx) => (
              <div key={idx} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      {MILESTONE_ICONS[m.icon]}
                    </svg>
                  </div>
                  {idx < milestones.length - 1 && <div className="w-0.5 flex-1 bg-gray-100 mt-2" />}
                </div>
                <div className="pb-8">
                  <p className="font-black text-gray-900 text-sm">{m.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{m.description}</p>
                  <p className="text-xs text-gray-300 mt-0.5">{formatDate(m.date)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  )
}
