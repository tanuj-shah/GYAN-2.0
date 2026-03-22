'use client'

/**
 * UsersTable — Admin user management table.
 * Approve, suspend, and delete users with optimistic UI updates.
 */

import { useState } from 'react'
import Image from 'next/image'
import { useAuthStore } from '@/store/authStore'
import { formatDate } from '@/lib/utils'
import type { Profile } from '@/types'

interface UsersTableProps {
  users: Profile[]
}

export default function UsersTable({ users: initialUsers }: UsersTableProps) {
  const [users, setUsers] = useState(initialUsers)
  const [loading, setLoading] = useState<Record<string, boolean>>({})
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const { setFlash } = useAuthStore()

  async function handleAction(userId: string, action: 'approve' | 'suspend') {
    setLoading(l => ({ ...l, [userId]: true }))
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, action }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      const newStatus = action === 'approve' ? 'active' : 'suspended'
      setUsers(u => u.map(x => x.user_id === userId ? { ...x, status: newStatus as Profile['status'] } : x))
      setFlash({ type: 'success', message: data.message })
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Action failed.' })
    } finally {
      setLoading(l => ({ ...l, [userId]: false }))
    }
  }

  async function handleDelete(userId: string) {
    setLoading(l => ({ ...l, [userId]: true }))
    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setUsers(u => u.filter(x => x.user_id !== userId))
      setConfirmDelete(null)
      setFlash({ type: 'success', message: 'User deleted.' })
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
    } finally {
      setLoading(l => ({ ...l, [userId]: false }))
    }
  }

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      active: 'bg-green-100 text-green-800',
      pending: 'bg-amber-100 text-amber-800',
      suspended: 'bg-red-100 text-red-800',
    }
    return map[status] ?? 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50">
            <tr>
              {['User', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                <th key={h} className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-widest">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-400 text-sm">
                  No users found.
                </td>
              </tr>
            )}
            {users.map(user => (
              <tr key={user.user_id} className="hover:bg-gray-50/50 transition-colors">
                {/* User */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {user.photo_url ? (
                      <Image src={user.photo_url} alt={user.full_name || 'User avatar'} width={36} height={36} className="w-9 h-9 rounded-xl object-cover" />
                    ) : (
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-secondary to-navy flex items-center justify-center text-white text-xs font-black">
                        {user.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U'}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-bold text-gray-900">{user.full_name || '—'}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                      <p className="text-xs text-gray-300">{user.profession || 'No profession'}</p>
                    </div>
                  </div>
                </td>
                {/* Role */}
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${user.role === 'admin' ? 'bg-secondary/10 text-secondary' : 'bg-gray-100 text-gray-600'}`}>
                    {user.role === 'admin' && (
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                      </svg>
                    )}
                    {user.role}
                  </span>
                </td>
                {/* Status */}
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${statusBadge(user.status)}`}>
                    {user.status}
                  </span>
                </td>
                {/* Joined */}
                <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                  {user.created_at ? formatDate(user.created_at) : '—'}
                </td>
                {/* Actions */}
                <td className="px-6 py-4">
                  {user.role === 'admin' ? (
                    <span className="text-xs text-gray-400 font-medium italic">Protected</span>
                  ) : (
                    <div className="flex items-center gap-2 flex-wrap">
                      {user.status !== 'active' && (
                        <button
                          onClick={() => handleAction(user.user_id, 'approve')}
                          disabled={loading[user.user_id]}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition-colors disabled:opacity-50"
                        >
                          Approve
                        </button>
                      )}
                      {user.status === 'active' && (
                        <button
                          onClick={() => handleAction(user.user_id, 'suspend')}
                          disabled={loading[user.user_id]}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-100 text-amber-700 hover:bg-amber-200 transition-colors disabled:opacity-50"
                        >
                          Suspend
                        </button>
                      )}
                      {confirmDelete === user.user_id ? (
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-500">Sure?</span>
                          <button
                            onClick={() => handleDelete(user.user_id)}
                            disabled={loading[user.user_id]}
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
                          onClick={() => setConfirmDelete(user.user_id)}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
