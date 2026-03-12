/**
 * Events Listing Page — GYAN 2.0
 * Replaces: public/events.php
 * Server Component: fetches upcoming/past events from Supabase.
 * Tab switching via ?tab=past URL search param.
 */

import { createClient } from '@/lib/supabase/server'
import PageHero from '@/components/ui/PageHero'
import EventCard from '@/components/events/EventCard'
import EventCountdown from '@/components/events/EventCountdown'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import type { Event } from '@/types'

export const metadata: Metadata = {
  title: 'Events — GYAN | Global Youth Alliance for Nepal',
  description:
    'Join GYAN at our upcoming and past events — leadership summits, community gatherings, webinars, and more across the globe.',
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const { tab } = await searchParams
  const activeTab = tab === 'past' ? 'past' : 'upcoming'

  const supabase = await createClient()

  const { data: upcomingRaw } = await supabase
    .from('events')
    .select('*')
    .eq('event_status', 'upcoming')
    .order('event_date', { ascending: true })

  const { data: pastRaw } = await supabase
    .from('events')
    .select('*')
    .eq('event_status', 'past')
    .order('event_date', { ascending: false })

  const upcoming = (upcomingRaw ?? []) as Event[]
  const past = (pastRaw ?? []) as Event[]

  const [spotlight, ...restUpcoming] = upcoming
  const displayEvents = activeTab === 'upcoming' ? restUpcoming : past

  return (
    <div className="min-h-screen">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <PageHero
        badge="Upcoming Initiatives"
        title="Events"
        subtitle="From intimate community meetups to global summits — our events bring the GYAN family together to connect, learn, and act."
      />

      {/* ── Tab Navigation ───────────────────────────────────── */}
      <section className="sticky top-0 z-30 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-0">
            <Link
              href="/events"
              className={`px-8 py-5 text-xs font-black uppercase tracking-widest border-b-[3px] transition-all ${
                activeTab === 'upcoming'
                  ? 'border-[#DC143C] text-[#DC143C] shadow-glow'
                  : 'border-transparent text-gray-400 hover:text-gray-700'
              }`}
            >
              Upcoming Initiatives
            </Link>
            <Link
              href="/events?tab=past"
              className={`px-8 py-5 text-xs font-black uppercase tracking-widest border-b-[3px] transition-all ${
                activeTab === 'past'
                  ? 'border-[#003893] text-[#003893]'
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

          {/* ── Spotlight Event (first upcoming only) ──────────── */}
          {activeTab === 'upcoming' && spotlight && (
            <div className="grid md:grid-cols-2 gap-0 rounded-[2.5rem] overflow-hidden border-[3px] border-[#8B0000] shadow-2xl">
              {/* Image */}
              <div className="relative aspect-[4/3] md:aspect-auto min-h-[300px]">
                <Image
                  src={spotlight.image_url || '/img/hero_1.png'}
                  alt={spotlight.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
                <div className="absolute top-6 left-6 bg-[#DC143C] text-white text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full">
                  Featured Event
                </div>
              </div>

              {/* Content */}
              <div className="bg-white p-10 md:p-14 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                    {formatDate(spotlight.event_date)}
                  </p>
                  <h2 className="text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-tighter mb-4">
                    {spotlight.title}
                  </h2>
                  {spotlight.location && (
                    <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
                      <svg className="w-4 h-4 text-[#DC143C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {spotlight.location}
                    </div>
                  )}
                  <p className="text-gray-600 leading-relaxed mb-8 line-clamp-3">
                    {spotlight.description}
                  </p>
                </div>

                {/* Countdown */}
                <div className="mb-8">
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Starts In</p>
                  <EventCountdown eventDate={spotlight.event_date} />
                </div>

                <Link
                  href={`/events/${spotlight.slug}`}
                  className="inline-flex items-center gap-2 bg-[#DC143C] hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs px-8 py-4 rounded-2xl transition-all w-fit"
                >
                  Explore Details
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
              </div>
            </div>
          )}

          {/* ── Events Grid ──────────────────────────────────────── */}
          {displayEvents.length > 0 ? (
            <div>
              {activeTab === 'upcoming' && restUpcoming.length > 0 && (
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-8">More Upcoming Events</h3>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {displayEvents.map(event => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-20">
              {activeTab === 'upcoming' && !spotlight ? (
                <>
                  <p className="text-gray-400 text-lg mb-4">No upcoming events at the moment.</p>
                  <p className="text-gray-400 text-sm">Check back soon — exciting events are being planned!</p>
                </>
              ) : activeTab === 'past' ? (
                <>
                  <p className="text-gray-400 text-lg mb-4">No past events found.</p>
                  <p className="text-gray-400 text-sm">Our event history will appear here.</p>
                </>
              ) : null}
            </div>
          )}

        </div>
      </div>

    </div>
  )
}
