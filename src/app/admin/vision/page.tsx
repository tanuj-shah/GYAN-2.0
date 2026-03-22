/**
 * Admin Vision 2035 Proposals Page
 * Replaces: public/admin/vision-proposals.php
 */

import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { logRouteError } from '@/lib/logger'
import VisionTable from '@/components/admin/VisionTable'
import type { VisionProposal } from '@/types'

export const metadata: Metadata = { title: 'Vision 2035 Proposals — Admin' }

type ProposalWithAuthor = VisionProposal & { author_name: string; author_email: string }

export default async function AdminVisionPage() {
  const supabase = await createClient()

  // Fetch proposals (no FK join — vision_proposals.user_id references auth.users, not profiles)
  const { data: proposalsRaw, error } = await supabase
    .from('vision_proposals')
    .select('*')
    .order('submitted_at', { ascending: false, nullsFirst: false })

  if (error) {
    logRouteError('admin/vision page fetch', error)
  }

  const allProposals = (proposalsRaw ?? []) as VisionProposal[]

  // Fetch author profiles separately
  const userIds = [...new Set(allProposals.map(p => p.user_id))]
  let profileMap: Record<string, { full_name: string; email: string }> = {}

  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, full_name, email')
      .in('user_id', userIds)

    profileMap = (profiles ?? []).reduce((acc, p) => {
      acc[p.user_id] = { full_name: p.full_name, email: p.email ?? '' }
      return acc
    }, {} as Record<string, { full_name: string; email: string }>)
  }

  const proposals: ProposalWithAuthor[] = allProposals.map(p => ({
    ...p,
    author_name: profileMap[p.user_id]?.full_name ?? 'Unknown',
    author_email: profileMap[p.user_id]?.email ?? '',
  }))

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-black text-secondary uppercase tracking-widest mb-2">Admin Panel</p>
        <h1 className="text-3xl font-black text-gray-900">Vision 2035 Proposals</h1>
        <p className="text-gray-500 mt-1 font-medium">
          Review and update the status of community proposals.
        </p>
      </div>

      <VisionTable proposals={proposals} />
    </div>
  )
}
