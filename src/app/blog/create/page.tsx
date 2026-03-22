/**
 * Blog Create Page — GYAN 2.0
 * Replaces: public/blog-create.php
 * Server Component: auth guard + pass userId to client form.
 */

import { createClient } from '@/lib/supabase/server'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'
import BlogCreateForm from '@/components/blog/BlogCreateForm'
import BlogSubmissionHistory from '@/components/blog/BlogSubmissionHistory'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import type { Profile, AuthUser } from '@/types'

export const metadata: Metadata = {
  title: 'Submit Content — GYAN',
  description: 'Share your story with the GYAN community.',
}

export default async function BlogCreatePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profileData } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  const profile = profileData as Profile | null

  const authUser: AuthUser = {
    id: user.id,
    email: user.email ?? '',
    role: profile?.role ?? 'user',
    status: profile?.status ?? 'active',
    full_name: profile?.full_name ?? 'GYAN Member',
    photo_url: profile?.photo_url ?? null,
  }

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      <DashboardSidebar user={authUser} />

      <main className="flex-1 min-w-0 p-4 md:p-10">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Editorial</p>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter">Submit Content</h1>
          <p className="text-gray-500 text-sm mt-1">Share your story, ideas, or insights with the GYAN community.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Form */}
          <div className="xl:col-span-2">
            <BlogCreateForm userId={user.id} />
          </div>

          {/* Submission History */}
          <div>
            <BlogSubmissionHistory userId={user.id} />
          </div>
        </div>
      </main>
    </div>
  )
}
