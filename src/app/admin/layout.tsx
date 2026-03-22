/**
 * Admin Layout — Shared layout for all /admin/* pages.
 * Wraps content in AdminSidebar. Root layout.tsx already provides Navbar+Footer.
 */

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AdminSidebar from '@/components/admin/AdminSidebar'
import type { AuthUser } from '@/types'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, photo_url, role, status')
    .eq('user_id', user.id)
    .single()

  // Defense in depth — middleware already checks this
  if (profile?.role !== 'admin') redirect('/dashboard')

  const authUser: AuthUser = {
    id: user.id,
    email: user.email ?? '',
    full_name: profile?.full_name ?? '',
    role: profile?.role ?? 'user',
    status: profile?.status ?? 'active',
    photo_url: profile?.photo_url ?? null,
  }

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      <AdminSidebar user={authUser} />
      <main className="flex-1 min-w-0 overflow-hidden">
        {children}
      </main>
    </div>
  )
}
