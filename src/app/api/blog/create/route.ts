/**
 * POST /api/blog/create
 * Validates blog submission and inserts to `blogs` table with status='pending'.
 */

import { createClient } from '@/lib/supabase/server'
import { slugify, isSupabaseStorageUrl } from '@/lib/utils'
import { NextResponse } from 'next/server'
import DOMPurify from 'isomorphic-dompurify'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized.' }, { status: 401 })
    }

    const body = await request.json()
    const { title, excerpt, content, featured_image } = body

    // Validate required fields
    if (!title?.trim()) {
      return NextResponse.json({ success: false, message: 'Blog title is required.' }, { status: 400 })
    }
    if (title.trim().length > 255) {
      return NextResponse.json({ success: false, message: 'Title must be 255 characters or fewer.' }, { status: 400 })
    }
    const stripped = content?.replace(/<[^>]*>/g, '').trim() ?? ''
    if (!stripped) {
      return NextResponse.json({ success: false, message: 'Blog content cannot be empty.' }, { status: 400 })
    }

    // Validate optional featured_image URL to prevent SSRF / open-redirect
    if (featured_image && !isSupabaseStorageUrl(featured_image)) {
      return NextResponse.json({ success: false, message: 'Invalid image URL.' }, { status: 400 })
    }

    // Sanitize HTML content to strip XSS vectors
    const safeContent = DOMPurify.sanitize(content)

    // Generate unique slug
    const slug = `${slugify(title.trim())}-${Date.now()}`

    const { data, error } = await supabase
      .from('blogs')
      .insert({
        user_id: user.id,
        title: title.trim(),
        slug,
        excerpt: excerpt?.trim() || null,
        content: safeContent,
        featured_image: featured_image ?? null,
        status: 'pending',
      })
      .select('id, slug')
      .single()

    if (error) throw error

    return NextResponse.json({
      success: true,
      message: 'Blog submitted for review!',
      data: { id: data.id, slug: data.slug },
    })
  } catch (err) {
    console.error('[blog/create]', err)
    return NextResponse.json({ success: false, message: 'Server error. Please try again.' }, { status: 500 })
  }
}
