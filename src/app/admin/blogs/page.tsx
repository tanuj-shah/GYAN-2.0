/**
 * Admin Blog Moderation Page
 * Replaces: public/admin/blogs.php
 */

import type { Metadata } from 'next'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import BlogsTable from '@/components/admin/BlogsTable'
import type { Blog } from '@/types'

export const metadata: Metadata = { title: 'Blog Review — Admin' }

// Always fetch fresh data — no caching for admin moderation queue
export const dynamic = 'force-dynamic'

export default async function AdminBlogsPage() {
  // Use service-role client: admin is already verified by admin layout.
  // This guarantees we see ALL blogs regardless of RLS policy state.
  const db = getSupabaseAdmin()

  const [pendingRes, approvedRes, rejectedRes] = await Promise.all([
    db.from('blogs').select('*').eq('status', 'pending').order('created_at', { ascending: false }).limit(50),
    db.from('blogs').select('*').eq('status', 'approved').order('created_at', { ascending: false }).limit(50),
    db.from('blogs').select('*').eq('status', 'rejected').order('created_at', { ascending: false }).limit(50),
  ])

  const allBlogs = [
    ...(pendingRes.data ?? []),
    ...(approvedRes.data ?? []),
    ...(rejectedRes.data ?? []),
  ] as Blog[]

  // Fetch author profiles separately
  const userIds = [...new Set(allBlogs.map(b => b.user_id))]
  let profileMap: Record<string, { full_name: string }> = {}

  if (userIds.length > 0) {
    const { data: profiles } = await db
      .from('profiles')
      .select('user_id, full_name')
      .in('user_id', userIds)

    profileMap = (profiles ?? []).reduce((acc, p) => {
      acc[p.user_id] = { full_name: p.full_name }
      return acc
    }, {} as Record<string, { full_name: string }>)
  }

  // Attach profiles object to match BlogsTable expected shape
  function withAuthor(blogs: Blog[]) {
    return blogs.map(b => ({
      ...b,
      profiles: profileMap[b.user_id] ?? { full_name: 'Unknown' },
    }))
  }

  const pending = withAuthor((pendingRes.data ?? []) as Blog[])
  const approved = withAuthor((approvedRes.data ?? []) as Blog[])
  const rejected = withAuthor((rejectedRes.data ?? []) as Blog[])

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-black text-secondary uppercase tracking-widest mb-2">Admin Panel</p>
        <h1 className="text-3xl font-black text-gray-900">Blog Review</h1>
        <p className="text-gray-500 mt-1 font-medium">
          Moderate community blog submissions.
          {(pending.length) > 0 && (
            <span className="ml-2 inline-flex items-center gap-1 text-primary font-black">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              {pending.length} pending review
            </span>
          )}
        </p>
      </div>

      <BlogsTable
        pending={pending}
        approved={approved}
        rejected={rejected}
      />
    </div>
  )
}
