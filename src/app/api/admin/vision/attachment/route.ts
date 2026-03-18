/**
 * GET /api/admin/vision/attachment?url=<encoded-url>
 * Secure proxy for Vision 2035 proposal attachment downloads.
 * Validates URL belongs to Supabase Storage, streams file with download headers.
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { rateLimit } from '@/lib/rate-limit'
import { logRouteError } from '@/lib/logger'

async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { user: null, isAdmin: false }
  const { data: profile } = await supabase
    .from('profiles').select('role, status').eq('user_id', user.id).single()
  return { user, isAdmin: profile?.role === 'admin' && profile?.status === 'active' }
}

export async function GET(request: Request) {
  const limited = await rateLimit(request, { prefix: 'admin', limit: 30, window: '1 m' })
  if (limited) return limited

  const { isAdmin } = await getAdminUser()
  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'url parameter is required.' }, { status: 400 })
  }

  // Validate URL belongs to Supabase Storage (prevent open redirect/SSRF).
  // Use hostname comparison instead of prefix matching to prevent bypass via
  // crafted domains like "abc.supabase.co.attacker.com".
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const decodedUrl = decodeURIComponent(url)

  let isValidHost = false
  try {
    const parsedTarget = new URL(decodedUrl)
    const parsedSupabase = new URL(supabaseUrl)
    isValidHost = parsedTarget.hostname === parsedSupabase.hostname
      && (parsedTarget.protocol === 'https:' || parsedTarget.protocol === 'http:')
  } catch {
    // Malformed URL
  }

  if (!supabaseUrl || !isValidHost) {
    return NextResponse.json({ error: 'Invalid file URL.' }, { status: 400 })
  }

  try {
    // Fetch with timeout to prevent hanging on unresponsive storage
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)
    let fileRes: Response
    try {
      fileRes = await fetch(decodedUrl, { signal: controller.signal })
    } finally {
      clearTimeout(timeout)
    }

    if (!fileRes.ok) {
      return NextResponse.json({ error: 'File not found.' }, { status: 404 })
    }

    // Validate Content-Type against allowlist to prevent serving executable content (e.g. text/html)
    const ALLOWED_CONTENT_TYPES = [
      'application/pdf',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv',
      'image/png',
      'image/jpeg',
      'image/webp',
      'application/octet-stream',
    ]
    const rawContentType = fileRes.headers.get('content-type') ?? 'application/octet-stream'
    // Extract MIME type without parameters (e.g. "text/html; charset=utf-8" → "text/html")
    const contentType = rawContentType.split(';')[0].trim().toLowerCase()

    if (!ALLOWED_CONTENT_TYPES.includes(contentType)) {
      return NextResponse.json(
        { error: 'File type not allowed for download.' },
        { status: 403 }
      )
    }

    const fileBuffer = await fileRes.arrayBuffer()

    // Extract and sanitize filename from URL to prevent header injection
    const urlParts = decodedUrl.split('/')
    const rawFilename = urlParts[urlParts.length - 1] ?? 'attachment'
    const filename = rawFilename.replace(/[^a-zA-Z0-9._-]/g, '_')

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': String(fileBuffer.byteLength),
      },
    })
  } catch (err) {
    logRouteError('vision/attachment', err)
    return NextResponse.json({ error: 'Failed to fetch file.' }, { status: 500 })
  }
}
