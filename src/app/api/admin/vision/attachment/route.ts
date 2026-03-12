/**
 * GET /api/admin/vision/attachment?url=<encoded-url>
 * Secure proxy for Vision 2035 proposal attachment downloads.
 * Validates URL belongs to Supabase Storage, streams file with download headers.
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { user: null, isAdmin: false }
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('user_id', user.id).single()
  return { user, isAdmin: profile?.role === 'admin' }
}

export async function GET(request: Request) {
  const { isAdmin } = await getAdminUser()
  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'url parameter is required.' }, { status: 400 })
  }

  // Validate URL belongs to Supabase Storage (prevent open redirect/SSRF)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const decodedUrl = decodeURIComponent(url)

  if (!supabaseUrl || !decodedUrl.startsWith(supabaseUrl)) {
    return NextResponse.json({ error: 'Invalid file URL.' }, { status: 400 })
  }

  try {
    const fileRes = await fetch(decodedUrl)
    if (!fileRes.ok) {
      return NextResponse.json({ error: 'File not found.' }, { status: 404 })
    }

    const contentType = fileRes.headers.get('content-type') ?? 'application/octet-stream'
    const fileBuffer = await fileRes.arrayBuffer()

    // Extract filename from URL
    const urlParts = decodedUrl.split('/')
    const filename = urlParts[urlParts.length - 1] ?? 'attachment'

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': String(fileBuffer.byteLength),
      },
    })
  } catch (err) {
    console.error('[vision/attachment]', err)
    return NextResponse.json({ error: 'Failed to fetch file.' }, { status: 500 })
  }
}
