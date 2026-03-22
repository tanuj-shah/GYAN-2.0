'use client'

/**
 * VisionTable — Admin Vision 2035 proposals management.
 * Filterable table + View Details modal + inline status update.
 */

import { useState, useMemo } from 'react'
import DOMPurify from 'isomorphic-dompurify'
import { useAuthStore } from '@/store/authStore'
import { formatDate, timeAgo } from '@/lib/utils'
import type { VisionProposal, ProposalStatus } from '@/types'

type ProposalWithAuthor = VisionProposal & { author_name: string; author_email: string }

interface VisionTableProps {
  proposals: ProposalWithAuthor[]
}

const ALL_STATUSES: ProposalStatus[] = ['Submitted', 'Under review', 'Rejected', 'Check Your Mail']

const statusColors: Record<string, string> = {
  'Submitted': 'bg-blue-100 text-blue-700',
  'Under review': 'bg-amber-100 text-amber-700',
  'Rejected': 'bg-red-100 text-red-600',
  'Check Your Mail': 'bg-green-100 text-green-700',
}

const priorityColors: Record<string, string> = {
  High: 'bg-red-100 text-red-700',
  Medium: 'bg-amber-100 text-amber-700',
  Low: 'bg-gray-100 text-gray-600',
}

export default function VisionTable({ proposals: initialProposals }: VisionTableProps) {
  const [proposals, setProposals] = useState(initialProposals)
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc')
  const [viewing, setViewing] = useState<ProposalWithAuthor | null>(null)
  const [editStatus, setEditStatus] = useState<ProposalStatus>('Submitted')
  const [adminNotes, setAdminNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [loadingDelete, setLoadingDelete] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [inlineUpdating, setInlineUpdating] = useState<number | null>(null)
  const { setFlash } = useAuthStore()

  // Stats
  const statusCounts = useMemo(() =>
    ALL_STATUSES.reduce((acc, s) => ({ ...acc, [s]: proposals.filter(p => p.status === s).length }), {} as Record<string, number>)
  , [proposals])

  // Filtered + sorted list
  const filtered = useMemo(() => {
    let list = [...proposals]
    if (statusFilter !== 'all') list = list.filter(p => p.status === statusFilter)
    if (priorityFilter !== 'all') list = list.filter(p => p.priority === priorityFilter)
    list.sort((a, b) => {
      const ta = new Date(a.submitted_at ?? 0).getTime()
      const tb = new Date(b.submitted_at ?? 0).getTime()
      return sortOrder === 'desc' ? tb - ta : ta - tb
    })
    return list
  }, [proposals, statusFilter, priorityFilter, sortOrder])

  function openModal(p: ProposalWithAuthor) {
    setViewing(p)
    setEditStatus(p.status as ProposalStatus)
    setAdminNotes(p.admin_notes ?? '')
  }

  async function handleSaveStatus() {
    if (!viewing) return
    setSaving(true)
    try {
      const res = await fetch('/api/admin/vision', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proposal_id: viewing.id,
          status: editStatus,
          admin_notes: adminNotes || undefined,
        }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setProposals(prev => prev.map(p => p.id === viewing.id
        ? { ...p, status: editStatus, admin_notes: adminNotes }
        : p
      ))
      setViewing(null)
      setFlash({ type: 'success', message: 'Proposal status updated.' })
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Update failed.' })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: number) {
    setLoadingDelete(id)
    try {
      const res = await fetch('/api/admin/vision', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proposal_id: id }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setProposals(prev => prev.filter(p => p.id !== id))
      setConfirmDelete(null)
      setFlash({ type: 'success', message: 'Proposal deleted.' })
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
    } finally {
      setLoadingDelete(null)
    }
  }

  async function handleInlineStatus(id: number, newStatus: ProposalStatus) {
    setInlineUpdating(id)
    try {
      const res = await fetch('/api/admin/vision', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proposal_id: id, status: newStatus }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setProposals(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p))
      setFlash({ type: 'success', message: 'Status updated.' })
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Update failed.' })
    } finally {
      setInlineUpdating(null)
    }
  }

  const selectCls = 'px-3 py-2 text-xs font-bold border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-secondary/20'

  return (
    <>
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {ALL_STATUSES.map(s => (
          <div key={s} className={`rounded-2xl px-5 py-4 ${statusColors[s] ?? 'bg-gray-100 text-gray-700'}`}>
            <p className="text-2xl font-black">{statusCounts[s] ?? 0}</p>
            <p className="text-xs font-bold opacity-80 mt-0.5">{s}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={selectCls}>
          <option value="all">All Status</option>
          {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className={selectCls}>
          <option value="all">All Priority</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select value={sortOrder} onChange={e => setSortOrder(e.target.value as 'asc' | 'desc')} className={selectCls}>
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
        <span className="text-xs text-gray-400 font-medium ml-auto">{filtered.length} proposals</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-50">
            <thead className="bg-gray-50">
              <tr>
                {['Submitter', 'Category', 'Priority', 'Status', 'Submitted', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-400 text-sm">No proposals found.</td></tr>
              )}
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-gray-900">{p.author_name}</p>
                    <p className="text-xs text-gray-400">{p.author_email}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">{p.category}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${priorityColors[p.priority ?? ''] ?? 'bg-gray-100 text-gray-600'}`}>
                      {p.priority ?? '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={p.status}
                      onChange={e => handleInlineStatus(p.id, e.target.value as ProposalStatus)}
                      disabled={inlineUpdating === p.id}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold border-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-secondary/20 disabled:opacity-50 ${statusColors[p.status] ?? 'bg-gray-100 text-gray-600'}`}
                    >
                      {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                    {p.submitted_at ? timeAgo(p.submitted_at) : '—'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openModal(p)}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-secondary/10 text-secondary hover:bg-secondary/20 transition-colors"
                      >
                        View
                      </button>
                      {confirmDelete === p.id ? (
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleDelete(p.id)} disabled={loadingDelete === p.id}
                            className="text-xs font-bold px-2 py-1 rounded bg-red-600 text-white hover:bg-red-700 disabled:opacity-50">
                            Yes
                          </button>
                          <button onClick={() => setConfirmDelete(null)}
                            className="text-xs font-bold px-2 py-1 rounded bg-gray-100 text-gray-600">
                            No
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => setConfirmDelete(p.id)}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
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

      {/* View Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setViewing(null)} />
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-gray-900">{viewing.title}</h2>
                <p className="text-sm text-gray-500 mt-1">
                  By <span className="font-bold">{viewing.author_name}</span> · {viewing.category}
                  {viewing.delegation && ` · ${viewing.delegation}`}
                </p>
              </div>
              <button onClick={() => setViewing(null)} className="text-gray-400 hover:text-gray-700 transition-colors flex-shrink-0">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Meta badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${statusColors[viewing.status] ?? 'bg-gray-100'}`}>
                  {viewing.status}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${priorityColors[viewing.priority ?? ''] ?? 'bg-gray-100 text-gray-600'}`}>
                  {viewing.priority ?? 'No priority'} Priority
                </span>
              </div>

              {/* Content */}
              <div className="bg-gray-50 rounded-xl p-4">
                <div
                  className="prose prose-sm max-w-none text-gray-700"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(viewing.proposal_text ?? '') }}
                />
              </div>

              {/* Attachments */}
              {viewing.attachments && Array.isArray(viewing.attachments) && viewing.attachments.length > 0 && (
                <div>
                  <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Attachments</p>
                  <div className="space-y-1">
                    {(viewing.attachments as Array<{ name: string; url: string }>).map((att, i) => (
                      <a
                        key={i}
                        href={att.url ? `/api/admin/vision/attachment?url=${encodeURIComponent(att.url)}` : '#'}
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-secondary hover:underline"
                      >
                        <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                        </svg>
                        {att.name || `Attachment ${i + 1}`}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Status update */}
              <div className="border-t border-gray-100 pt-5 space-y-3">
                <p className="text-xs font-black text-gray-700 uppercase tracking-widest">Update Status</p>
                <select
                  value={editStatus}
                  onChange={e => setEditStatus(e.target.value as ProposalStatus)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-bold bg-gray-50 focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
                >
                  {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <textarea
                  value={adminNotes}
                  onChange={e => setAdminNotes(e.target.value)}
                  rows={3}
                  placeholder="Admin notes (optional, visible to submitter)"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary resize-none"
                />
                <button
                  onClick={handleSaveStatus}
                  disabled={saving}
                  className="w-full bg-secondary hover:bg-navy text-white font-black text-sm py-3 rounded-xl transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : 'Save Status & Notify User'}
                </button>
                <a
                  href={`/api/admin/vision/download?proposal_id=${viewing.id}`}
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 border border-secondary text-secondary hover:bg-secondary/5 font-black text-sm py-3 rounded-xl transition-all"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download as PDF
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
