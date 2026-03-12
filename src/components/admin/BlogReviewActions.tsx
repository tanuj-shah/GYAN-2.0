'use client'

/**
 * BlogReviewActions — Approve, Reject, Delete buttons for admin blog preview page.
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'

interface Props {
  blogId: number
  currentStatus: string
}

export default function BlogReviewActions({ blogId, currentStatus }: Props) {
  const router = useRouter()
  const { setFlash } = useAuthStore()
  const [loading, setLoading] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  async function handleAction(action: 'approve' | 'reject') {
    setLoading(action)
    try {
      const res = await fetch('/api/admin/blogs', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blog_id: blogId, action }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setFlash({ type: 'success', message: data.message })
      router.refresh()
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Action failed.' })
    } finally {
      setLoading(null)
    }
  }

  async function handleDelete() {
    setLoading('delete')
    try {
      const res = await fetch('/api/admin/blogs', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blog_id: blogId }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setFlash({ type: 'success', message: 'Blog deleted.' })
      router.push('/admin/blogs')
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
      setLoading(null)
    }
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {currentStatus !== 'approved' && (
        <button
          onClick={() => handleAction('approve')}
          disabled={loading !== null}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50"
        >
          {loading === 'approve' ? 'Approving…' : 'Approve'}
        </button>
      )}
      {currentStatus !== 'rejected' && (
        <button
          onClick={() => handleAction('reject')}
          disabled={loading !== null}
          className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50"
        >
          {loading === 'reject' ? 'Rejecting…' : 'Reject'}
        </button>
      )}
      {confirmDelete ? (
        <div className="flex items-center gap-1">
          <button
            onClick={handleDelete}
            disabled={loading !== null}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50"
          >
            {loading === 'delete' ? 'Deleting…' : 'Confirm Delete'}
          </button>
          <button
            onClick={() => setConfirmDelete(false)}
            className="px-3 py-2 border border-gray-200 text-gray-500 text-xs font-bold rounded-xl hover:border-gray-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirmDelete(true)}
          disabled={loading !== null}
          className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-black uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50"
        >
          Delete
        </button>
      )}
    </div>
  )
}
