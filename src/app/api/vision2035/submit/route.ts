/**
 * POST /api/vision2035/submit
 * Validates and inserts a Vision 2035 proposal.
 */

import { createClient } from '@/lib/supabase/server'
import { countWords, isSupabaseStorageUrl } from '@/lib/utils'
import { rateLimit } from '@/lib/rate-limit'
import { NextResponse } from 'next/server'
import { logRouteError } from '@/lib/logger'
import DOMPurify from 'isomorphic-dompurify'
import { z } from 'zod'
import type { ProposalCategory, ProposalDelegation } from '@/types'

const MAX_WORDS = 600

const VALID_CATEGORIES: ProposalCategory[] = [
  'Policy Recommendations',
  'Local issue/grievance',
  'Technical solution',
  'Visionary Concept',
  'Other',
]

const VALID_DELEGATIONS: ProposalDelegation[] = [
  'Ministry of Finance',
  'National Planning Commission',
  'Municipality',
  'Local Level',
  'Other',
]
const VisionSubmitSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  category: z.enum(VALID_CATEGORIES as [ProposalCategory, ...ProposalCategory[]], {
    message: 'Invalid or missing category.',
  }),
  other_category: z.string().optional().nullable(),
  delegation: z.enum(VALID_DELEGATIONS as [ProposalDelegation, ...ProposalDelegation[]], {
    message: 'Invalid or missing target delegation.',
  }),
  other_delegation: z.string().optional().nullable(),
  priority: z.enum(['Low', 'Medium', 'High'] as const, {
    message: 'Invalid priority.',
  }),
  proposal_text: z.string().min(1, 'Proposal text is required.'),
  attachments: z.array(z.record(z.string(), z.unknown())).optional().nullable(),
})

const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024 // 10 MB
const ALLOWED_ATTACHMENT_MIMES = [
  'application/pdf',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/csv',
  'image/png',
  'image/jpeg',
]

export async function POST(request: Request) {
  try {
    // Rate limit: 5 requests per minute per IP
    const limited = await rateLimit(request, { prefix: 'vision-submit', limit: 5, window: '1 m' })
    if (limited) return limited

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized.' }, { status: 401 })
    }

    const body = await request.json()

    // ── Validate required fields with Zod ────────────────────────
    const parseResult = VisionSubmitSchema.safeParse(body)
    if (!parseResult.success) {
      return NextResponse.json({ success: false, message: parseResult.error.issues[0].message }, { status: 400 })
    }
    const {
      title,
      category,
      other_category,
      delegation,
      other_delegation,
      priority,
      proposal_text,
      attachments,
    } = parseResult.data

    // Check that proposal_text isn't just HTML tags with no content
    const stripped = proposal_text.replace(/<[^>]*>/g, '').trim()
    if (!stripped) {
      return NextResponse.json({ success: false, message: 'Proposal text is required.' }, { status: 400 })
    }

    // Server-side word count check
    const words = countWords(proposal_text ?? '')
    if (words > MAX_WORDS) {
      return NextResponse.json(
        { success: false, message: `Proposal exceeds ${MAX_WORDS} words (${words} found).` },
        { status: 400 }
      )
    }

    // Sanitize HTML content before storage to prevent XSS
    const safeProposalText = DOMPurify.sanitize(proposal_text)

    // Validate attachment objects to prevent SSRF / open-redirect
    if (attachments && Array.isArray(attachments)) {
      for (const att of attachments) {
        if (
          typeof att !== 'object' || att === null ||
          typeof att.name !== 'string' || !att.name.trim() ||
          typeof att.stored_name !== 'string' || !att.stored_name.trim() ||
          typeof att.mime_type !== 'string' ||
          typeof att.size !== 'number' ||
          (att.url != null && (typeof att.url !== 'string' || !isSupabaseStorageUrl(att.url)))
        ) {
          return NextResponse.json({ success: false, message: 'Invalid attachment data.' }, { status: 400 })
        }
        // Validate MIME type against allowlist
        if (!ALLOWED_ATTACHMENT_MIMES.includes(att.mime_type)) {
          return NextResponse.json({ success: false, message: 'File type not allowed. Accepted: PDF, Excel, CSV, PNG, JPG.' }, { status: 400 })
        }
        // Validate file size
        if (att.size > MAX_ATTACHMENT_SIZE) {
          return NextResponse.json({ success: false, message: 'File too large (max 10 MB per file).' }, { status: 400 })
        }
      }
    }

    const { data, error } = await supabase
      .from('vision_proposals')
      .insert({
        user_id: user.id,
        title: title.trim(),
        category,
        other_category: other_category ?? null,
        delegation,
        other_delegation: other_delegation ?? null,
        priority,
        proposal_text: safeProposalText,
        attachments: Array.isArray(attachments) && attachments.length > 0 ? attachments : null,
        status: 'Submitted',
      })
      .select('id')
      .single()

    if (error) throw error

    return NextResponse.json({
      success: true,
      message: 'Proposal submitted successfully!',
      data: { id: data.id },
    })
  } catch (err) {
    logRouteError('vision2035/submit', err)
    return NextResponse.json({ success: false, message: 'Server error. Please try again.' }, { status: 500 })
  }
}
