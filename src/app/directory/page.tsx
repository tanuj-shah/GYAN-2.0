/**
 * Community Directory — GYAN 2.0
 * Replaces: public/directory.php
 * Server Component: fetches public members with optional search filters.
 */

import { createClient } from '@/lib/supabase/server'
import PageHero from '@/components/ui/PageHero'
import DirectorySearchForm from '@/components/directory/DirectorySearchForm'
import MemberCard from '@/components/directory/MemberCard'
import type { PublicProfile } from '@/components/directory/MemberCard'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import Pagination from '@/components/ui/Pagination'

export const metadata: Metadata = {
  title: 'Community Directory — GYAN',
  description: 'Browse and connect with GYAN\'s global community of Nepali youth — professionals, entrepreneurs, and changemakers from around the world.',
}

const PAGE_SIZE = 24

interface Props {
  searchParams: Promise<{ q?: string; country?: string; profession?: string; page?: string }>
}

export default async function DirectoryPage({ searchParams }: Props) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { q, country, profession, page: pageParam } = await searchParams
  const currentPage = Math.max(1, parseInt(pageParam ?? '1', 10) || 1)
  const from = (currentPage - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  let query = supabase
    .from('profiles')
    .select('user_id, full_name, profession, country, skills, skills_text, photo_url, social_links, bio', { count: 'exact' })
    .eq('is_public', true)
    .neq('status', 'suspended')

  if (q?.trim()) {
    query = query.or(`full_name.ilike.%${q.trim()}%,skills_text.ilike.%${q.trim()}%`)
  }
  if (country?.trim()) {
    query = query.ilike('country', `%${country.trim()}%`)
  }
  if (profession?.trim()) {
    query = query.ilike('profession', `%${profession.trim()}%`)
  }

  const { data: membersRaw, count } = await query.range(from, to)
  const members = (membersRaw ?? []) as PublicProfile[]
  const total = count ?? 0
  const totalPages = Math.ceil(total / PAGE_SIZE)

  // Preserve existing search filters in pagination links
  const paginationParams: Record<string, string> = {}
  if (q) paginationParams.q = q
  if (country) paginationParams.country = country
  if (profession) paginationParams.profession = profession

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <PageHero
        badge="Global Network"
        title="Community Directory"
        subtitle="Connect with GYAN's global family — professionals, entrepreneurs, researchers, and changemakers united by their love for Nepal."
      />

      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Search Form */}
          <div className="mb-10">
            <DirectorySearchForm defaultQ={q} defaultCountry={country} defaultProfession={profession} />
          </div>

          {/* Results header */}
          <div className="flex items-center justify-between mb-8">
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">
              {total} member{total !== 1 ? 's' : ''} found
            </p>
            {(q || country || profession) && (
              <Link href="/directory" className="text-xs font-bold text-primary hover:underline">
                Clear filters
              </Link>
            )}
          </div>

          {/* Members Grid */}
          {members.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 mx-auto bg-gray-50 rounded-2xl flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <p className="text-gray-400 text-lg mb-2">No members found.</p>
              <p className="text-gray-400 text-sm">Try adjusting your search filters.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {members.map(member => (
                  <MemberCard key={member.user_id} member={member} />
                ))}
              </div>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                basePath="/directory"
                searchParams={paginationParams}
              />
            </>
          )}
        </div>
      </section>
    </div>
  )
}
