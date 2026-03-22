'use client'

/**
 * BlogsTable — Admin blog moderation with pending/approved/rejected tabs.
 */

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import { formatDate } from '@/lib/utils'
import type { Blog } from '@/types'

type BlogWithAuthor = Blog & { profiles: unknown }

interface BlogsTableProps {
  pending: BlogWithAuthor[]
  approved: BlogWithAuthor[]
  rejected: BlogWithAuthor[]
}

type Tab = 'pending' | 'approved' | 'rejected'

function getAuthorName(blog: BlogWithAuthor): string {
  const profiles = blog.profiles as { full_name: string }[] | { full_name: string } | null
  if (Array.isArray(profiles)) return profiles[0]?.full_name ?? 'Unknown'
  if (profiles && typeof profiles === 'object') return (profiles as { full_name: string }).full_name ?? 'Unknown'
  return 'Unknown'
}

export default function BlogsTable({ pending, approved, rejected }: BlogsTableProps) {
  const [activeTab, setActiveTab] = useState<Tab>('pending')
  const [lists, setLists] = useState<Record<Tab, BlogWithAuthor[]>>({ pending, approved, rejected })
  const [loading, setLoading] = useState<Record<number, boolean>>({})
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const { setFlash } = useAuthStore()

  const tabs: { key: Tab; label: string; count: number; color: string }[] = [
    { key: 'pending', label: 'Pending', count: lists.pending.length, color: 'text-amber-600' },
    { key: 'approved', label: 'Approved', count: lists.approved.length, color: 'text-green-600' },
    { key: 'rejected', label: 'Rejected', count: lists.rejected.length, color: 'text-red-600' },
  ]

  async function handleStatusChange(blogId: number, action: 'approve' | 'reject', fromTab: Tab) {
    setLoading(l => ({ ...l, [blogId]: true }))
    try {
      const res = await fetch('/api/admin/blogs', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blog_id: blogId, action }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)

      // Move blog from current tab to new tab
      const targetTab = action === 'approve' ? 'approved' : 'rejected'
      const blog = lists[fromTab].find(b => b.id === blogId)
      if (blog) {
        const updatedBlog = { ...blog, status: targetTab as Blog['status'] }
        setLists(prev => ({
          ...prev,
          [fromTab]: prev[fromTab].filter(b => b.id !== blogId),
          [targetTab]: [updatedBlog, ...prev[targetTab]],
        }))
      }
      setFlash({ type: 'success', message: data.message })
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Action failed.' })
    } finally {
      setLoading(l => ({ ...l, [blogId]: false }))
    }
  }

  async function handleDelete(blogId: number, fromTab: Tab) {
    setLoading(l => ({ ...l, [blogId]: true }))
    try {
      const res = await fetch('/api/admin/blogs', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blog_id: blogId }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setLists(prev => ({ ...prev, [fromTab]: prev[fromTab].filter(b => b.id !== blogId) }))
      setConfirmDelete(null)
      setFlash({ type: 'success', message: 'Blog deleted.' })
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
    } finally {
      setLoading(l => ({ ...l, [blogId]: false }))
    }
  }

  const currentBlogs = lists[activeTab]

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        {tabs.map(({ key, label, count, color }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-colors ${
              activeTab === key
                ? `${color} border-b-2 border-current`
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            {label}
            <span className={`text-xs px-2 py-0.5 rounded-full font-black ${
              activeTab === key ? 'bg-current/10' : 'bg-gray-100 text-gray-500'
            }`}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-50">
          <thead className="bg-gray-50">
            <tr>
              {['Post', 'Author', 'Date', 'Actions'].map(h => (
                <th key={h} className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-widest">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {currentBlogs.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-400 text-sm">
                  No {activeTab} posts.
                </td>
              </tr>
            )}
            {currentBlogs.map(blog => (
              <tr key={blog.id} className="hover:bg-gray-50/50 transition-colors">
                {/* Post */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {blog.featured_image ? (
                      <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                        <Image
                          src={blog.featured_image}
                          alt={blog.title}
                          width={40}
                          height={40}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex-shrink-0 flex items-center justify-center">
                        <svg className="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate max-w-[200px]">{blog.title}</p>
                      <p className="text-xs text-gray-400 font-mono truncate max-w-[200px]">{blog.slug}</p>
                    </div>
                  </div>
                </td>
                {/* Author */}
                <td className="px-6 py-4 text-sm text-gray-700 font-medium">
                  {getAuthorName(blog)}
                </td>
                {/* Date */}
                <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                  {blog.created_at ? formatDate(blog.created_at) : '—'}
                </td>
                {/* Actions */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/admin/blogs/${blog.id}`}
                      className="text-xs font-bold px-3 py-1.5 rounded-lg bg-secondary/10 text-secondary hover:bg-secondary/20 transition-colors"
                    >
                      View
                    </Link>
                    {activeTab !== 'approved' && (
                      <button
                        onClick={() => handleStatusChange(blog.id, 'approve', activeTab)}
                        disabled={loading[blog.id]}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition-colors disabled:opacity-50"
                      >
                        Approve
                      </button>
                    )}
                    {activeTab !== 'rejected' && (
                      <button
                        onClick={() => handleStatusChange(blog.id, 'reject', activeTab)}
                        disabled={loading[blog.id]}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors disabled:opacity-50"
                      >
                        Reject
                      </button>
                    )}
                    {confirmDelete === blog.id ? (
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">Sure?</span>
                        <button
                          onClick={() => handleDelete(blog.id, activeTab)}
                          disabled={loading[blog.id]}
                          className="text-xs font-bold px-2 py-1 rounded bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => setConfirmDelete(null)}
                          className="text-xs font-bold px-2 py-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDelete(blog.id)}
                        disabled={loading[blog.id]}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors disabled:opacity-50"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
