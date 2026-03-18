/**
 * Admin Vision 2035 Proposals API
 * PATCH  — update proposal status + insert user notification
 * DELETE — delete proposal
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { ProposalStatus } from '@/types'
import { auditLog } from '@/lib/audit'
import { rateLimit } from '@/lib/rate-limit'
import { logRouteError } from '@/lib/logger'

async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, isAdmin: false }
  const { data: profile } = await supabase
    .from('profiles').select('role, status').eq('user_id', user.id).single()
  return { supabase, user, isAdmin: profile?.role === 'admin' && profile?.status === 'active' }
}

export async function PATCH(req: Request) {
  try {
    const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
    if (limited) return limited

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

    // Sanitize and length-limit admin notes
    let safeNotes: string | null = null
    if (admin_notes != null && typeof admin_notes === 'string') {
      const stripped = admin_notes.trim().replace(/<[^>]*>/g, '')
      if (stripped.length > 2000) {
        return NextResponse.json({ success: false, message: 'Admin notes must be 2000 characters or fewer.' }, { status: 400 })
      }
      safeNotes = stripped || null
    }

    // Update proposal status
    const { data: proposal, error } = await supabase
      .from('vision_proposals')
      .update({
        status,
        admin_notes: safeNotes,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', proposal_id)
      .select('user_id, title')
      .single()

    if (error) {
      console.error('[admin/vision] PATCH:', error.message)
      return NextResponse.json({ success: false, message: 'Failed to update proposal.' }, { status: 500 })
    }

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
        logRouteError('vision notification insert', notifErr)
      }
    }

    await auditLog('vision.update_status', user.id, { proposal_id, new_status: status })
    return NextResponse.json({ success: true, message: 'Proposal status updated.' })
  } catch (err) {
    logRouteError('admin/vision PATCH', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const limited = await rateLimit(req, { prefix: 'admin', limit: 30, window: '1 m' })
    if (limited) return limited

    const { supabase, user, isAdmin } = await getAdminUser()
    if (!isAdmin || !user) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

    const body = await req.json() as { proposal_id: number }
    if (!body.proposal_id) {
      return NextResponse.json({ success: false, message: 'proposal_id is required.' }, { status: 400 })
    }

    // Delete related notifications first (FK: vision_notifications.proposal_id → vision_proposals.id)
    await supabase.from('vision_notifications').delete().eq('proposal_id', body.proposal_id)

    const { error } = await supabase.from('vision_proposals').delete().eq('id', body.proposal_id)
    if (error) {
      console.error('[admin/vision] DELETE:', error.message)
      return NextResponse.json({ success: false, message: 'Failed to delete proposal.' }, { status: 500 })
    }

    await auditLog('vision.delete', user.id, { proposal_id: body.proposal_id })
    return NextResponse.json({ success: true, message: 'Proposal deleted.' })
  } catch (err) {
    logRouteError('admin/vision DELETE', err)
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 })
  }
}
