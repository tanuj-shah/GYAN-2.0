/**
 * Admin Blog Moderation Page
 * Replaces: public/admin/blogs.php
 */

import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import BlogsTable from '@/components/admin/BlogsTable'
import type { Blog } from '@/types'

export const metadata: Metadata = { title: 'Blog Review — Admin' }

export default async function AdminBlogsPage() {
  const supabase = await createClient()

  // Fetch blogs without FK join (blogs.user_id references auth.users, not profiles)
  // Limit each status to 50 to prevent loading thousands of records at once
  const [pendingRes, approvedRes, rejectedRes] = await Promise.all([
    supabase.from('blogs').select('*').eq('status', 'pending').order('created_at', { ascending: false }).limit(50),
    supabase.from('blogs').select('*').eq('status', 'approved').order('created_at', { ascending: false }).limit(50),
    supabase.from('blogs').select('*').eq('status', 'rejected').order('created_at', { ascending: false }).limit(50),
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
    const { data: profiles } = await supabase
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
