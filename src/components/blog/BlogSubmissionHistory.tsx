'use client'

/**
 * BlogSubmissionHistory — GYAN 2.0
 * Shows user's past blog submissions with status badges.
 */

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils'
import type { Blog } from '@/types'

interface Props {
  userId: string
}

const STATUS_STYLES: Record<string, string> = {
  pending:  'bg-amber-50 text-amber-700 border border-amber-200',
  approved: 'bg-green-50 text-green-700 border border-green-200',
  rejected: 'bg-red-50 text-red-700 border border-red-200',
}

export default function BlogSubmissionHistory({ userId }: Props) {
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchBlogs() {
      const supabase = createClient()
      const { data, error: fetchError } = await supabase
        .from('blogs')
        .select('id, title, status, created_at, slug')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10)
      if (fetchError) {
        setError('Unable to load submissions. Please try again.')
      } else {
        setBlogs((data ?? []) as Blog[])
      }
      setLoading(false)
    }
    fetchBlogs()
  }, [userId])

  return (
    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-50">
        <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest">Your Submissions</h2>
        <p className="text-xs text-gray-400 mt-0.5">Recent editorial history</p>
      </div>

      <div className="p-4">
        {loading ? (
          <div className="py-8 flex justify-center">
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="text-xs text-red-400 font-bold uppercase tracking-widest">{error}</p>
          </div>
        ) : blogs.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">No submissions yet</p>
            <p className="text-xs text-gray-300 mt-1">Your submitted stories will appear here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {blogs.map(blog => (
              <div key={blog.id} className="p-4 bg-gray-50 rounded-xl">
                <p className="text-xs font-black text-gray-700 leading-snug line-clamp-2 mb-2">
                  {blog.title}
                </p>
                <div className="flex items-center justify-between">
                  <span className={`inline-block text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${STATUS_STYLES[blog.status] ?? STATUS_STYLES.pending}`}>
                    {blog.status}
                  </span>
                  <span className="text-[10px] text-gray-400 font-bold">
                    {formatDate(blog.created_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
