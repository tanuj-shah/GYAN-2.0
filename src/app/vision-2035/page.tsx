/**
 * Vision 2035 Page — GYAN 2.0
 * Replaces: public/vision-2035.php
 * Server Component: auth guard + pass userId to client components.
 */

import { createClient } from '@/lib/supabase/server'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'
import ProposalForm from '@/components/vision2035/ProposalForm'
import ProposalsHistory from '@/components/vision2035/ProposalsHistory'
import { redirect } from 'next/navigation'
import Image from 'next/image'
import type { Metadata } from 'next'
import type { Profile, AuthUser } from '@/types'

export const metadata: Metadata = {
  title: 'Vision 2035 — GYAN',
  description: 'Submit your proposals and ideas for a better Nepal.',
}

export default async function Vision2035Page() {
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
          <Image
            src="/img/Vision_2035_logo.png"
            alt="Vision 2035"
            width={80}
            height={80}
            className="mb-3"
          />
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Civic Engagement</p>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter">Vision 2035</h1>
          <p className="text-gray-500 text-sm mt-1">
            Submit your proposals, ideas, and recommendations directly to Nepal&apos;s decision-makers.
          </p>
        </div>

        {/* Info Banner */}
        <div className="mb-8 bg-gradient-to-r from-secondary to-primary rounded-[1.5rem] p-6 text-white">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="font-black text-sm uppercase tracking-widest mb-1">Your Voice Matters</h3>
              <p className="text-white/80 text-xs leading-relaxed">
                GYAN Vision 2035 channels the collective wisdom of the Nepali diaspora into actionable proposals
                for government ministries, planning commissions, and local authorities. Each submission is reviewed
                and forwarded to the appropriate delegation.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Proposal Form */}
          <div className="xl:col-span-2">
            <ProposalForm userId={user.id} />
          </div>

          {/* Proposals History */}
          <div>
            <ProposalsHistory userId={user.id} />
          </div>
        </div>
      </main>
    </div>
  )
}
