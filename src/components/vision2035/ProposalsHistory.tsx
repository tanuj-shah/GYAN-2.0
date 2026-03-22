'use client'

/**
 * ProposalsHistory — GYAN 2.0
 * Shows the user's past Vision 2035 proposal submissions.
 */

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils'
import type { VisionProposal } from '@/types'

interface Props {
  userId: string
}

const STATUS_STYLES: Record<string, string> = {
  'Submitted':       'bg-blue-50 text-blue-700 border border-blue-200',
  'Under review':    'bg-purple-50 text-purple-700 border border-purple-200',
  'Rejected':        'bg-red-50 text-red-700 border border-red-200',
  'Check Your Mail': 'bg-green-50 text-green-700 border border-green-200',
}

const PRIORITY_STYLES: Record<string, string> = {
  Low:    'bg-green-50 text-green-700 border border-green-200',
  Medium: 'bg-amber-50 text-amber-700 border border-amber-200',
  High:   'bg-red-50 text-red-700 border border-red-200',
}

export default function ProposalsHistory({ userId }: Props) {
  const [proposals, setProposals] = useState<VisionProposal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchProposals() {
      const supabase = createClient()
      const { data, error: fetchError } = await supabase
        .from('vision_proposals')
        .select('id, title, category, priority, status, submitted_at')
        .eq('user_id', userId)
        .order('submitted_at', { ascending: false })
        .limit(10)
      if (fetchError) {
        setError('Unable to load proposals. Please try again.')
      } else {
        setProposals((data ?? []) as VisionProposal[])
      }
      setLoading(false)
    }
    fetchProposals()
  }, [userId])

  return (
    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-50">
        <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest">Your Proposals</h2>
        <p className="text-xs text-gray-400 mt-0.5">Submission history</p>
      </div>

      <div className="p-4">
        {loading ? (
          <div className="py-8 flex justify-center">
            <div className="w-5 h-5 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="text-xs text-red-400 font-bold uppercase tracking-widest">{error}</p>
          </div>
        ) : proposals.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">No proposals yet</p>
            <p className="text-xs text-gray-300 mt-1">Your submitted proposals will appear here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {proposals.map(proposal => (
              <div key={proposal.id} className="p-4 bg-gray-50 rounded-xl">
                <p className="text-xs font-black text-gray-700 leading-snug line-clamp-2 mb-2">
                  {proposal.title}
                </p>
                <p className="text-[10px] text-gray-400 mb-2">{proposal.category}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`inline-block text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${PRIORITY_STYLES[proposal.priority] ?? ''}`}>
                    {proposal.priority}
                  </span>
                  <span className={`inline-block text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${STATUS_STYLES[proposal.status] ?? ''}`}>
                    {proposal.status}
                  </span>
                  <span className="text-[10px] text-gray-400 font-bold ml-auto">
                    {formatDate(proposal.submitted_at)}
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
