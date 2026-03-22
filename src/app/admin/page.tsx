/**
 * Admin Dashboard Page
 * Replaces: public/admin/index.php
 */

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import AdminStatCard from '@/components/admin/AdminStatCard'

export const metadata: Metadata = { title: 'Admin Dashboard — GYAN' }

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const [membersRes, eventsRes, blogsRes, messagesRes, visionRes, recentUsersRes, recentBlogsRes, recentMsgsRes, recentVisionRes] = await Promise.all([
    supabase.from('profiles').select('user_id', { count: 'exact', head: true }),
    supabase.from('events').select('id', { count: 'exact', head: true }).eq('event_status', 'upcoming'),
    supabase.from('blogs').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    supabase.from('vision_proposals').select('id', { count: 'exact', head: true }).eq('status', 'Submitted'),
    supabase.from('profiles').select('full_name, created_at').order('created_at', { ascending: false }).limit(3),
    supabase.from('blogs').select('title, status, created_at').order('created_at', { ascending: false }).limit(3),
    supabase.from('contact_messages').select('name, status, created_at').order('created_at', { ascending: false }).limit(3),
    supabase.from('vision_proposals').select('title, status, submitted_at').order('submitted_at', { ascending: false }).limit(3),
  ])

  const totalMembers = membersRes.count ?? 0
  const activeEvents = eventsRes.count ?? 0
  const pendingBlogs = blogsRes.count ?? 0
  const newMessages = messagesRes.count ?? 0
  const pendingVision = visionRes.count ?? 0

  // Merge and sort activity feed (latest 5)
  type FeedItem = { label: string; time: string; color: string; icon: string }
  const feedItems: FeedItem[] = [
    ...(recentUsersRes.data ?? []).map(u => ({
      label: `New member joined: ${u.full_name ?? 'Unknown'}`,
      time: u.created_at,
      color: '#003893',
      icon: 'user',
    })),
    ...(recentBlogsRes.data ?? []).map(b => ({
      label: `Blog submitted: "${b.title.slice(0, 40)}${b.title.length > 40 ? '…' : ''}"`,
      time: b.created_at,
      color: b.status === 'pending' ? '#DC143C' : '#16a34a',
      icon: 'blog',
    })),
    ...(recentMsgsRes.data ?? []).map(m => ({
      label: `New message from ${m.name}`,
      time: m.created_at,
      color: '#D4AF37',
      icon: 'message',
    })),
    ...(recentVisionRes.data ?? []).map(v => ({
      label: `Vision proposal: "${v.title.slice(0, 40)}${v.title.length > 40 ? '…' : ''}"`,
      time: v.submitted_at,
      color: v.status === 'Submitted' ? '#7c3aed' : '#16a34a',
      icon: 'vision',
    })),
  ]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 5)

  const quickLinks = [
    { label: 'Review Blog Posts', href: '/admin/blogs', desc: 'Approve or reject community submissions', color: '#DC143C' },
    { label: 'Community Directory', href: '/admin/users', desc: 'Manage member accounts and roles', color: '#003893' },
    { label: 'Event Calendar', href: '/admin/events', desc: 'Create and manage events', color: '#D4AF37' },
    { label: 'Vision 2035', href: '/admin/vision', desc: 'Review vision proposals', color: '#7c3aed' },
  ]

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-black text-secondary uppercase tracking-widest mb-2">Admin Panel</p>
        <h1 className="text-3xl font-black text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1 font-medium">Platform health at a glance.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
        <AdminStatCard
          label="Total Members"
          value={totalMembers}
          accentColor="#003893"
          icon={<path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />}
        />
        <AdminStatCard
          label="Active Events"
          value={activeEvents}
          accentColor="#D4AF37"
          icon={<path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />}
        />
        <AdminStatCard
          label="Pending Blogs"
          value={pendingBlogs}
          accentColor="#DC143C"
          pulse={pendingBlogs > 0}
          icon={<path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />}
        />
        <AdminStatCard
          label="New Messages"
          value={newMessages}
          accentColor="#16a34a"
          pulse={newMessages > 0}
          icon={<path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />}
        />
        <AdminStatCard
          label="Vision 2035"
          value={pendingVision}
          accentColor="#7c3aed"
          pulse={pendingVision > 0}
          icon={<path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178zM15 12a3 3 0 11-6 0 3 3 0 016 0z" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        {/* Quick Management — dark theme */}
        <div className="lg:col-span-2">
          <h2 className="text-lg font-black text-gray-900 mb-4">Quick Management</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickLinks.map(({ label, href, desc, color }) => (
              <Link
                key={href}
                href={href}
                className="group bg-gray-900 rounded-2xl p-6 hover:bg-gray-800 transition-all"
              >
                <div className="w-10 h-10 rounded-xl mb-4 flex items-center justify-center"
                  style={{ backgroundColor: `${color}30` }}>
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: color }} />
                </div>
                <h3 className="font-black text-white text-sm group-hover:text-gray-200 transition-colors">{label}</h3>
                <p className="text-xs text-gray-400 mt-1">{desc}</p>
                <div className="mt-4 flex items-center text-xs font-bold text-gray-500 group-hover:text-gray-300 transition-colors">
                  Go
                  <svg className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Platform Activity */}
        <div>
          <h2 className="text-lg font-black text-gray-900 mb-4">Recent Activity</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50">
            {feedItems.length === 0 ? (
              <p className="p-6 text-sm text-gray-400">No recent activity.</p>
            ) : (
              feedItems.map((item, i) => (
                <div key={i} className="flex items-start gap-3 p-4">
                  <span
                    className="mt-1 w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-700 leading-snug">{item.label}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5 font-bold uppercase tracking-wider">{timeAgo(item.time)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
