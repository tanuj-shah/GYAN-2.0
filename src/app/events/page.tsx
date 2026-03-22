/**
 * Events Listing Page — GYAN 2.0
 * Replaces: public/events.php
 * Server Component: fetches upcoming/past events from Supabase.
 * Tab switching via ?tab=past URL search param.
 * Pagination via ?page=N URL search param.
 */

import { createClient } from '@/lib/supabase/server'
import PageHero from '@/components/ui/PageHero'
import EventCard from '@/components/events/EventCard'
import EventCountdown from '@/components/events/EventCountdown'
import Pagination from '@/components/ui/Pagination'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import type { Event } from '@/types'

export const metadata: Metadata = {
  title: 'Events — GYAN | Global Youth Alliance for Nepal',
  description:
    'Join GYAN at our upcoming and past events — leadership summits, community gatherings, webinars, and more across the globe.',
}

const EVENTS_PER_PAGE = 6

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; page?: string }>
}) {
  const { tab, page: pageParam } = await searchParams
  const activeTab = tab === 'past' ? 'past' : 'upcoming'
  const currentPage = Math.max(1, parseInt(pageParam ?? '1', 10) || 1)

  const supabase = await createClient()

  let spotlight: Event | null = null
  let displayEvents: Event[] = []
  let totalPages = 1

  const now = new Date().toISOString()

  if (activeTab === 'upcoming') {
    // Spotlight: always the very first upcoming event (shown on all pages)
    const { data: spotlightArr } = await supabase
      .from('events')
      .select('*')
      .gte('event_date', now)
      .order('event_date', { ascending: true })
      .range(0, 0)
    spotlight = ((spotlightArr ?? [])[0] ?? null) as Event | null

    // Grid: remaining upcoming events starting at index 1, paginated
    const gridFrom = (currentPage - 1) * EVENTS_PER_PAGE + 1
    const gridTo = gridFrom + EVENTS_PER_PAGE - 1

    const { data: gridData, count: totalUpcoming } = await supabase
      .from('events')
      .select('*', { count: 'exact' })
      .gte('event_date', now)
      .order('event_date', { ascending: true })
      .range(gridFrom, gridTo)

    displayEvents = (gridData ?? []) as Event[]
    // Subtract 1 to exclude the spotlight from the grid page count
    const gridCount = Math.max(0, (totalUpcoming ?? 0) - 1)
    totalPages = Math.ceil(gridCount / EVENTS_PER_PAGE) || 1

  } else {
    // Past events — straightforward pagination
    const from = (currentPage - 1) * EVENTS_PER_PAGE
    const to = from + EVENTS_PER_PAGE - 1

    const { data: pastData, count: totalPast } = await supabase
      .from('events')
      .select('*', { count: 'exact' })
      .lt('event_date', now)
      .order('event_date', { ascending: false })
      .range(from, to)

    displayEvents = (pastData ?? []) as Event[]
    totalPages = Math.ceil((totalPast ?? 0) / EVENTS_PER_PAGE) || 1
  }

  return (
    <div className="min-h-screen">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <PageHero
        badge="Upcoming Initiatives"
        title="Events"
        subtitle="From intimate community meetups to global summits — our events bring the GYAN family together to connect, learn, and act."
      />

      {/* ── Tab Navigation ───────────────────────────────────── */}
      <section className="sticky top-[95px] lg:top-[115px] z-30 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center gap-0">
            <Link
              href="/events"
              className={`px-4 sm:px-8 py-4 sm:py-5 text-[10px] sm:text-xs font-black uppercase tracking-widest border-b-[3px] transition-all ${
                activeTab === 'upcoming'
                  ? 'border-primary text-primary shadow-glow'
                  : 'border-transparent text-gray-400 hover:text-gray-700'
              }`}
            >
              Upcoming Initiatives
            </Link>
            <Link
              href="/events?tab=past"
              className={`px-4 sm:px-8 py-4 sm:py-5 text-[10px] sm:text-xs font-black uppercase tracking-widest border-b-[3px] transition-all ${
                activeTab === 'past'
                  ? 'border-secondary text-secondary'
                  : 'border-transparent text-gray-400 hover:text-gray-700'
              }`}
            >
              Past Achievements
            </Link>
          </div>
        </div>
      </section>

      <div className="py-12 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">

          {/* ── Spotlight Event (first upcoming, always shown on upcoming tab) ── */}
          {activeTab === 'upcoming' && spotlight && (
            <div className="group/spot grid md:grid-cols-2 gap-0 rounded-2xl md:rounded-[2.5rem] overflow-hidden border-[3px] border-maroon shadow-2xl hover:shadow-3xl transition-shadow duration-500">
              {/* Image — clickable */}
              <Link href={`/events/${spotlight.slug}`} className="relative aspect-[4/3] md:aspect-auto min-h-[300px] overflow-hidden block">
                <Image
                  src={spotlight.image_url || '/img/mountain.webp'}
                  alt={spotlight.title}
                  fill
                  className="object-cover transform group-hover/spot:scale-105 transition-transform duration-700 ease-out"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
                <div className="absolute top-6 left-6 bg-primary text-white text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-lg">
                  Featured Event
                </div>
              </Link>

              {/* Content */}
              <div className="bg-white p-6 md:p-14 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                    {formatDate(spotlight.event_date)}
                  </p>
                  <h2 className="text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-tighter mb-4">
                    <Link href={`/events/${spotlight.slug}`} className="hover:text-primary transition-colors">
                      {spotlight.title}
                    </Link>
                  </h2>
                  {spotlight.location && (
                    <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
                      <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {spotlight.location}
                    </div>
                  )}
                  {spotlight.description && (
                    <p className="text-gray-600 leading-relaxed mb-8 line-clamp-3">
                      {spotlight.description.replace(/<[^>]*>/g, '').slice(0, 200)}
                    </p>
                  )}
                </div>

                {/* Countdown */}
                <div className="mb-8">
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Starts In</p>
                  <EventCountdown eventDate={spotlight.event_date} />
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    href={`/events/${spotlight.slug}`}
                    className="inline-flex items-center gap-2 bg-primary hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs px-8 py-4 rounded-2xl transition-all hover:shadow-glow"
                  >
                    Explore Details
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </Link>
                  {spotlight.registration_url && (() => {
                    const deadlinePast = spotlight.registration_deadline
                      ? new Date(spotlight.registration_deadline) < new Date()
                      : false
                    const isClosed = !spotlight.registration_enabled || deadlinePast
                    return isClosed ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Registration Closed
                      </span>
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        <a
                          href={spotlight.registration_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest text-xs px-8 py-4 rounded-2xl transition-all"
                        >
                          Register Now
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                        {spotlight.registration_deadline && (
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-1">
                            Deadline: {formatDate(spotlight.registration_deadline)}
                          </span>
                        )}
                      </div>
                    )
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* ── Events Grid ──────────────────────────────────────── */}
          {displayEvents.length > 0 && (
            <div>
              {activeTab === 'upcoming' && spotlight && (
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-8">More Upcoming Events</h3>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {displayEvents.map(event => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                basePath="/events"
                searchParams={activeTab === 'past' ? { tab: 'past' } : {}}
              />
            </div>
          )}

          {/* ── Empty State ───────────────────────────────────────── */}
          {displayEvents.length === 0 && !spotlight && (
            <div className="text-center py-20">
              {activeTab === 'upcoming' ? (
                <>
                  <p className="text-gray-400 text-lg mb-4">No upcoming events at the moment.</p>
                  <p className="text-gray-400 text-sm">Check back soon — exciting events are being planned!</p>
                </>
              ) : (
                <>
                  <p className="text-gray-400 text-lg mb-4">No past events found.</p>
                  <p className="text-gray-400 text-sm">Our event history will appear here.</p>
                </>
              )}
            </div>
          )}

        </div>
      </div>

    </div>
  )
}
