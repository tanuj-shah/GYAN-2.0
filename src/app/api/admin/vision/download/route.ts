/**
 * GET /api/admin/vision/download?proposal_id=<id>
 * Generates and downloads a PDF of a Vision 2035 proposal.
 * Admin-only. Uses jspdf for server-side PDF generation.
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { jsPDF } from 'jspdf'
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

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim()
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })
}

export async function GET(request: Request) {
  try {
  const limited = await rateLimit(request, { prefix: 'admin', limit: 30, window: '1 m' })
  if (limited) return limited

  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const proposalId = searchParams.get('proposal_id')

  if (!proposalId || isNaN(Number(proposalId))) {
    return NextResponse.json({ error: 'Valid proposal_id is required.' }, { status: 400 })
  }

  // Fetch proposal
  const { data: proposal, error } = await supabase
    .from('vision_proposals')
    .select('*')
    .eq('id', proposalId)
    .single()

  if (error || !proposal) {
    return NextResponse.json({ error: 'Proposal not found.' }, { status: 404 })
  }

  // Fetch author profile separately (no FK from vision_proposals→profiles)
  let authorName = 'Unknown'
  if (proposal.user_id) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('user_id', proposal.user_id)
      .single()
    if (profile?.full_name) authorName = profile.full_name
  }
  const proposalText = stripHtml(proposal.proposal_text ?? '')

  // Generate PDF
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 20
  const contentWidth = pageWidth - margin * 2
  let y = 20

  // Header bar
  doc.setFillColor(0, 56, 147) // #003893 royal blue
  doc.rect(0, 0, pageWidth, 14, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text('GYAN — Vision 2035 Proposal', margin, 9)
  doc.text(`ID: ${proposal.id}`, pageWidth - margin, 9, { align: 'right' })

  y = 24

  // Title
  doc.setTextColor(30, 30, 30)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  const titleLines = doc.splitTextToSize(proposal.title ?? 'Untitled', contentWidth)
  doc.text(titleLines, margin, y)
  y += titleLines.length * 8 + 4

  // Divider
  doc.setDrawColor(220, 220, 220)
  doc.line(margin, y, pageWidth - margin, y)
  y += 6

  // Meta fields
  const meta = [
    ['Category', proposal.category ?? '—'],
    ['Delegation', proposal.delegation ?? '—'],
    ['Priority', proposal.priority ?? '—'],
    ['Status', proposal.status ?? '—'],
    ['Author', authorName],
    ['Submitted', proposal.submitted_at ? formatDate(proposal.submitted_at) : '—'],
  ]

  doc.setFontSize(9)
  for (const [label, value] of meta) {
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(80, 80, 80)
    doc.text(`${label}:`, margin, y)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(30, 30, 30)
    doc.text(String(value), margin + 32, y)
    y += 6
  }

  y += 4
  // Divider
  doc.line(margin, y, pageWidth - margin, y)
  y += 8

  // Proposal text heading
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 56, 147)
  doc.text('Proposal', margin, y)
  y += 6

  // Proposal text body
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(40, 40, 40)
  const bodyLines = doc.splitTextToSize(proposalText, contentWidth)

  for (const line of bodyLines) {
    if (y > 270) {
      doc.addPage()
      y = 20
    }
    doc.text(line, margin, y)
    y += 5.5
  }

  // Footer
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(150, 150, 150)
    doc.text(
      `GYAN — Vision 2035 | Page ${i} of ${pageCount} | Generated ${new Date().toLocaleDateString('en-US')}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'center' }
    )
  }

  // Output as buffer
  const pdfBuffer = Buffer.from(doc.output('arraybuffer'))

  return new NextResponse(pdfBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="vision-proposal-${proposal.id}.pdf"`,
      'Content-Length': String(pdfBuffer.length),
    },
  })
  } catch (err) {
    logRouteError('admin/vision/download', err)
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 })
  }
}
