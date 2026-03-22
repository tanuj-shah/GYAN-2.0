/**
 * Edit Profile Page — GYAN 2.0
 * Replaces: public/edit_profile.php
 * Server Component: fetches profile. Client form handles edits + photo upload.
 */

import { createClient } from '@/lib/supabase/server'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'
import ProfileEditForm from '@/components/edit-profile/ProfileEditForm'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import type { Profile, AuthUser } from '@/types'

export const metadata: Metadata = {
  title: 'Edit Profile — GYAN',
}

export default async function EditProfilePage() {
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
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Your Account</p>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter">Profile Settings</h1>
          <p className="text-gray-500 text-sm mt-1">Update your personal information and public profile.</p>
        </div>

        {profile ? (
          <ProfileEditForm profile={profile} userId={user.id} />
        ) : (
          <div className="bg-white rounded-[2rem] border border-gray-100 p-12 text-center">
            <p className="text-gray-400">Profile not found. Please contact support.</p>
          </div>
        )}
      </main>
    </div>
  )
}
