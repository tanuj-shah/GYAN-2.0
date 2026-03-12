'use client'

/**
 * EventsList — Admin filterable events list with edit/delete actions.
 */

import { useState } from 'react'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import { formatDateTime } from '@/lib/utils'
import type { Event } from '@/types'

interface EventsListProps {
  initialEvents: Event[]
}

export default function EventsList({ initialEvents }: EventsListProps) {
  const [events, setEvents] = useState(initialEvents)
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'past'>('all')
  const [regFilter, setRegFilter] = useState<'all' | 'enabled' | 'disabled'>('all')
  const [loading, setLoading] = useState<Record<number, boolean>>({})
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const { setFlash } = useAuthStore()

  const filtered = events.filter(e => {
    if (statusFilter !== 'all' && e.event_status !== statusFilter) return false
    if (regFilter === 'enabled' && !e.registration_enabled) return false
    if (regFilter === 'disabled' && e.registration_enabled) return false
    return true
  })

  async function handleDelete(id: number) {
    setLoading(l => ({ ...l, [id]: true }))
    try {
      const res = await fetch(`/api/admin/events/${id}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setEvents(ev => ev.filter(e => e.id !== id))
      setConfirmDelete(null)
      setFlash({ type: 'success', message: 'Event deleted.' })
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
    } finally {
      setLoading(l => ({ ...l, [id]: false }))
    }
  }

  const selectCls = 'px-3 py-2 text-xs font-bold border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#003893]/20'

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header + Filters */}
      <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center gap-3">
        <h2 className="text-lg font-black text-gray-900 flex-1">Events List</h2>
        <div className="flex items-center gap-2">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as typeof statusFilter)} className={selectCls}>
            <option value="all">All Status</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
          </select>
          <select value={regFilter} onChange={e => setRegFilter(e.target.value as typeof regFilter)} className={selectCls}>
            <option value="all">All Reg</option>
            <option value="enabled">Reg On</option>
            <option value="disabled">Reg Off</option>
          </select>
        </div>
      </div>

      {/* List */}
      <div className="divide-y divide-gray-50 max-h-[700px] overflow-y-auto">
        {filtered.length === 0 && (
          <div className="p-10 text-center text-gray-400 text-sm">No events match the filters.</div>
        )}
        {filtered.map(event => (
          <div key={event.id} className="p-4 hover:bg-gray-50/50 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-black text-gray-900 text-sm truncate">{event.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {event.event_date ? formatDateTime(event.event_date) : '—'}
                </p>
                {event.location && (
                  <p className="text-xs text-gray-400 mt-0.5">{event.location}</p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    event.event_status === 'upcoming'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {event.event_status === 'upcoming' ? 'Upcoming' : 'Past'}
                  </span>
                  {event.registration_enabled && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                      Reg On
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <Link
                  href={`/admin/events/${event.id}/edit`}
                  className="p-1.5 text-gray-400 hover:text-[#003893] hover:bg-[#003893]/10 rounded-lg transition-colors"
                  title="Edit"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </Link>
                <Link
                  href={`/events/${event.slug}`}
                  target="_blank"
                  className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  title="View"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </Link>
                {confirmDelete === event.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDelete(event.id)}
                      disabled={loading[event.id]}
                      className="p-1 text-xs font-bold rounded bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      ✓
                    </button>
                    <button
                      onClick={() => setConfirmDelete(null)}
                      className="p-1 text-xs font-bold rounded bg-gray-100 text-gray-600 hover:bg-gray-200"
                    >
                      ✗
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDelete(event.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
