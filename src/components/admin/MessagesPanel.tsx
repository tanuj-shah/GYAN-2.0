'use client'

/**
 * MessagesPanel — Admin contact messages as stacked cards.
 */

import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { timeAgo } from '@/lib/utils'
import type { ContactMessage } from '@/types'

interface MessagesPanelProps {
  messages: ContactMessage[]
}

export default function MessagesPanel({ messages: initial }: MessagesPanelProps) {
  const [messages, setMessages] = useState(initial)
  const [loading, setLoading] = useState<Record<number, boolean>>({})
  const [expanded, setExpanded] = useState<Record<number, boolean>>({})
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const { setFlash } = useAuthStore()

  async function markRead(id: number) {
    setLoading(l => ({ ...l, [id]: true }))
    try {
      const res = await fetch('/api/admin/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message_id: id }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setMessages(m => m.map(x => x.id === id ? { ...x, status: 'read' as ContactMessage['status'] } : x))
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Action failed.' })
    } finally {
      setLoading(l => ({ ...l, [id]: false }))
    }
  }

  async function deleteMessage(id: number) {
    setLoading(l => ({ ...l, [id]: true }))
    try {
      const res = await fetch('/api/admin/messages', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message_id: id }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setMessages(m => m.filter(x => x.id !== id))
      setConfirmDelete(null)
      setFlash({ type: 'success', message: 'Message deleted.' })
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
    } finally {
      setLoading(l => ({ ...l, [id]: false }))
    }
  }

  if (messages.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
        <svg className="w-12 h-12 mx-auto text-gray-200 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
        <p className="text-gray-400 font-medium">No messages yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {messages.map(msg => (
        <div
          key={msg.id}
          className={`bg-white rounded-2xl shadow-sm border transition-all ${msg.status === 'new' ? 'border-[#003893]/20' : 'border-gray-100'}`}
        >
          <div className="p-6">
            {/* Header row */}
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-3">
                {msg.status === 'new' ? (
                  <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    New
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-500">
                    Read
                  </span>
                )}
                <h3 className="font-black text-gray-900 text-sm">{msg.subject}</h3>
              </div>
              <p className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">
                {msg.created_at ? timeAgo(msg.created_at) : ''}
              </p>
            </div>

            {/* Sender */}
            <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="font-semibold">{msg.name}</span>
              </span>
              <a
                href={`mailto:${msg.email}`}
                className="flex items-center gap-1.5 text-[#003893] hover:underline"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                {msg.email}
              </a>
            </div>

            {/* Message text */}
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 mb-4">
              <p className={`text-sm text-gray-700 italic leading-relaxed ${expanded[msg.id] ? '' : 'line-clamp-3'}`}>
                &ldquo;{msg.message}&rdquo;
              </p>
              {msg.message.length > 200 && (
                <button
                  onClick={() => setExpanded(e => ({ ...e, [msg.id]: !e[msg.id] }))}
                  className="mt-2 text-xs font-bold text-[#003893] hover:underline"
                >
                  {expanded[msg.id] ? 'Show less' : 'Read more'}
                </button>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {msg.status === 'new' && (
                <button
                  onClick={() => markRead(msg.id)}
                  disabled={loading[msg.id]}
                  className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#003893]/10 text-[#003893] hover:bg-[#003893]/20 transition-colors disabled:opacity-50"
                >
                  Mark as Read
                </button>
              )}
              {confirmDelete === msg.id ? (
                <div className="flex items-center gap-1">
                  <span className="text-xs text-gray-500">Delete?</span>
                  <button
                    onClick={() => deleteMessage(msg.id)}
                    disabled={loading[msg.id]}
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
                  onClick={() => setConfirmDelete(msg.id)}
                  className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
