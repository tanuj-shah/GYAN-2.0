/**
 * POST /api/vision2035/submit
 * Validates and inserts a Vision 2035 proposal.
 */

import { createClient } from '@/lib/supabase/server'
import { countWords, isSupabaseStorageUrl } from '@/lib/utils'
import { NextResponse } from 'next/server'
import DOMPurify from 'isomorphic-dompurify'

const MAX_WORDS = 600

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized.' }, { status: 401 })
    }

    const body = await request.json()
    const {
      title,
      category,
      other_category,
      delegation,
      other_delegation,
      priority,
      proposal_text,
      attachments,
    } = body

    // Validate required fields
    if (!title?.trim()) {
      return NextResponse.json({ success: false, message: 'Title is required.' }, { status: 400 })
    }
    if (!category) {
      return NextResponse.json({ success: false, message: 'Category is required.' }, { status: 400 })
    }
    if (!delegation) {
      return NextResponse.json({ success: false, message: 'Target delegation is required.' }, { status: 400 })
    }
    if (!priority || !['Low', 'Medium', 'High'].includes(priority)) {
      return NextResponse.json({ success: false, message: 'Invalid priority.' }, { status: 400 })
    }
    const stripped = proposal_text?.replace(/<[^>]*>/g, '').trim() ?? ''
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
        attachments: attachments && attachments.length > 0 ? attachments : null,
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
    console.error('[vision2035/submit]', err)
    return NextResponse.json({ success: false, message: 'Server error. Please try again.' }, { status: 500 })
  }
}
