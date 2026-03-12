/**
 * Admin Vision 2035 Proposals API
 * PATCH  — update proposal status + insert user notification
 * DELETE — delete proposal
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { ProposalStatus } from '@/types'

async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, isAdmin: false }
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('user_id', user.id).single()
  return { supabase, user, isAdmin: profile?.role === 'admin' }
}

export async function PATCH(req: Request) {
  const { supabase, user, isAdmin } = await getAdminUser()
  if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const body = await req.json() as {
    proposal_id: number
    status: ProposalStatus
    admin_notes?: string
  }

  const { proposal_id, status, admin_notes } = body
  if (!proposal_id || !status) {
    return NextResponse.json({ success: false, message: 'proposal_id and status are required.' }, { status: 400 })
  }

  // Update proposal status
  const { data: proposal, error } = await supabase
    .from('vision_proposals')
    .update({
      status,
      admin_notes: admin_notes ?? null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', proposal_id)
    .select('user_id, title')
    .single()

  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })

  // Insert notification (non-fatal if fails)
  if (proposal?.user_id) {
    try {
      await supabase.from('vision_notifications').insert({
        user_id: proposal.user_id,
        proposal_id,
        message: `Your proposal "${proposal.title}" status has been updated to: ${status}`,
        is_read: false,
      })
    } catch (notifErr) {
      console.error('[vision notification insert failed]', notifErr)
    }
  }

  return NextResponse.json({ success: true, message: 'Proposal status updated.' })
}

export async function DELETE(req: Request) {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const body = await req.json() as { proposal_id: number }
  if (!body.proposal_id) {
    return NextResponse.json({ success: false, message: 'proposal_id is required.' }, { status: 400 })
  }

  const { error } = await supabase.from('vision_proposals').delete().eq('id', body.proposal_id)
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })

  return NextResponse.json({ success: true, message: 'Proposal deleted.' })
}
