/**
 * Admin Blogs API
 * PATCH  — approve or reject a blog post
 * DELETE — delete a blog post
 */

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, isAdmin: false }
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('user_id', user.id).single()
  return { supabase, user, isAdmin: profile?.role === 'admin' }
}

export async function PATCH(req: Request) {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const body = await req.json() as { blog_id: number; action: 'approve' | 'reject' }
  const { blog_id, action } = body

  if (!blog_id || !action) {
    return NextResponse.json({ success: false, message: 'blog_id and action are required.' }, { status: 400 })
  }

  const newStatus = action === 'approve' ? 'approved' : 'rejected'
  const { error } = await supabase.from('blogs').update({ status: newStatus }).eq('id', blog_id)
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })

  return NextResponse.json({ success: true, message: `Blog ${newStatus}.` })
}

export async function DELETE(req: Request) {
  const { supabase, isAdmin } = await getAdminUser()
  if (!isAdmin) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })

  const body = await req.json() as { blog_id: number }
  if (!body.blog_id) {
    return NextResponse.json({ success: false, message: 'blog_id is required.' }, { status: 400 })
  }

  const { error } = await supabase.from('blogs').delete().eq('id', body.blog_id)
  if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 })

  return NextResponse.json({ success: true, message: 'Blog deleted.' })
}
