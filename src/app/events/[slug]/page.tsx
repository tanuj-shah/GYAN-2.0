/**
 * Single Event Page — GYAN 2.0
 * Replaces: public/event.php?slug=X
 * Server Component + generateMetadata + EventCountdown client component.
 */

import { createClient } from '@/lib/supabase/server'
import EventCountdown from '@/components/events/EventCountdown'
import EventGalleryPreview from '@/components/events/EventGalleryPreview'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { Event, GalleryImage } from '@/types'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://gyan.org.np'
  const supabase = await createClient()
  const { data: event } = await supabase
    .from('events')
    .select('title, description, image_url, event_date, location')
    .eq('slug', slug)
    .single()

  if (!event) return { title: 'Event Not Found — GYAN' }

  const pageUrl = `${siteUrl}/events/${slug}`
  const description = event.description?.slice(0, 160)

  return {
    title: `${event.title} — GYAN Events`,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: event.title,
      description,
      type: 'website',
      url: pageUrl,
      siteName: 'GYAN',
      images: event.image_url
        ? [{ url: event.image_url, width: 1200, height: 630, alt: event.title }]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: event.title,
      description,
      images: event.image_url ? [event.image_url] : undefined,
    },
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
  })
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: eventRaw } = await supabase
    .from('events')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!eventRaw) notFound()

  const event = eventRaw as Event

  const { data: galleryRaw } = await supabase
    .from('gallery_images')
    .select('*')
    .eq('event_id', event.id)
    .limit(6)

  const gallery = (galleryRaw ?? []) as GalleryImage[]

  const isPast = new Date(event.event_date) < new Date()

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://gyan.org.np'

  const eventJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: event.description,
    startDate: event.event_date,
    ...(event.location && {
      location: {
        '@type': 'Place',
        name: event.location,
      },
    }),
    image: event.image_url ?? undefined,
    url: `${siteUrl}/events/${event.slug}`,
    organizer: {
      '@type': 'Organization',
      name: 'GYAN — Global Youth Alliance for Nepal',
      url: siteUrl,
    },
    eventStatus: isPast
      ? 'https://schema.org/EventScheduled'
      : 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  }

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
      />

      {/* ── Hero Header ──────────────────────────────────────── */}
      <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
        <Image
          src={event.image_url || '/img/mountain.webp'}
          alt={event.title}
          fill
          className="object-cover"
          style={{ filter: 'brightness(0.4)' }}
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        {/* Status badge */}
        <div className="absolute top-6 left-6">
          <span className={`text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full ${isPast ? 'bg-gray-700 text-gray-200' : 'bg-primary text-white'}`}>
            {isPast ? 'Past Event' : 'Upcoming Event'}
          </span>
        </div>

        {/* Back button */}
        <div className="absolute top-6 right-6">
          <Link
            href="/events"
            className="flex items-center gap-2 text-white/80 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            All Events
          </Link>
        </div>

        {/* Event title */}
        <div className="absolute bottom-0 left-0 right-0 px-6 pb-10 max-w-7xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter uppercase leading-none mb-4">
            {event.title}
          </h1>
          <div className="flex flex-wrap gap-6 text-white/70 text-sm">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {formatDate(event.event_date)}
            </div>
            {event.location && (
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {event.location}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Body ─────────────────────────────────────────────── */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-12">

            {/* ── Left/Main: Description + Gallery + Share ──────── */}
            <div className="lg:col-span-2 space-y-12">
              {/* Description */}
              <div>
                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-6">About This Event</h2>
                <div className="prose prose-gray max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {event.description}
                </div>
                {/* Posted date */}
                {event.posted_date && (
                  <p className="mt-6 text-xs font-bold text-gray-400 uppercase tracking-widest">
                    Posted: {formatDate(event.posted_date)}
                  </p>
                )}
              </div>

              {/* Gallery Preview — opens lightbox on click */}
              {gallery.length > 0 && (
                <EventGalleryPreview images={gallery} eventId={event.id} />
              )}

              {/* Share buttons */}
              <div className="border-t border-gray-100 pt-8">
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Share This Event</p>
                <div className="flex flex-wrap items-center gap-3">
                  {/* Facebook */}
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${process.env.NEXT_PUBLIC_APP_URL || ''}/events/${event.slug}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    Facebook
                  </a>
                  {/* Twitter/X */}
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(event.title)}&url=${encodeURIComponent(`${process.env.NEXT_PUBLIC_APP_URL || ''}/events/${event.slug}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    Twitter
                  </a>
                  {/* LinkedIn */}
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${process.env.NEXT_PUBLIC_APP_URL || ''}/events/${event.slug}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-[#0A66C2] hover:bg-[#0958a8] text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                    LinkedIn
                  </a>
                </div>
              </div>
            </div>

            {/* ── Right: Registration Card ──────────────────────── */}
            <div className="lg:col-span-1 lg:sticky lg:top-[128px] lg:self-start">
              <div className="bg-white rounded-2xl border-2 border-maroon shadow-lg overflow-hidden">
                {/* Dark header */}
                <div className={`px-5 py-3 ${isPast ? 'bg-gray-700' : 'bg-gray-900'}`}>
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">
                    {isPast ? 'Event Details' : 'Secure Your Seat'}
                  </h3>
                </div>
                <div className="p-5 space-y-4">

                {/* Progress bar for upcoming events */}
                {!isPast && event.posted_date && (
                  (() => {
                    const posted = new Date(event.posted_date).getTime()
                    const eventEnd = new Date(event.event_date).getTime()
                    const now = Date.now()
                    const total = eventEnd - posted
                    const elapsed = now - posted
                    const pct = Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)))
                    return (
                      <div>
                        <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                          <span>Time Elapsed</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )
                  })()
                )}

                {/* Event meta */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <div>
                      <p className="text-xs text-gray-500">{formatDate(event.event_date)}</p>
                      <p className="text-xs text-gray-400">{formatTime(event.event_date)}</p>
                    </div>
                  </div>
                  {event.location && (
                    <div className="flex items-center gap-2.5">
                      <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <p className="text-xs text-gray-500">{event.location}</p>
                    </div>
                  )}
                </div>

                {/* Countdown — ticks to registration deadline if open, else to event start */}
                {!isPast && (() => {
                  const hasOpenDeadline =
                    event.registration_enabled &&
                    event.registration_deadline &&
                    new Date(event.registration_deadline) > new Date()
                  return hasOpenDeadline ? (
                    <div>
                      <p className="text-xs font-black text-amber-600 uppercase tracking-widest mb-2">Registration Closes In</p>
                      <EventCountdown eventDate={event.registration_deadline!} />
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Starts In</p>
                      <EventCountdown eventDate={event.event_date} />
                    </div>
                  )
                })()}

                {/* Registration deadline with date + time */}
                {!isPast && event.registration_deadline && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    <p className="text-xs font-black text-amber-700 uppercase tracking-widest mb-1">Registration Deadline</p>
                    <p className="text-xs font-bold text-amber-800">{formatDate(event.registration_deadline)}</p>
                    <p className="text-xs text-amber-700 mt-0.5">{formatTime(event.registration_deadline)}</p>
                  </div>
                )}

                {/* CTA */}
                {!isPast && event.registration_enabled && event.registration_url ? (
                  <a
                    href={event.registration_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center bg-primary hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs py-3 rounded-xl shadow transition-all"
                  >
                    Register Now
                  </a>
                ) : !isPast && event.registration_url && !event.registration_enabled ? (
                  <div className="w-full text-center bg-gray-100 text-gray-400 font-black uppercase tracking-widest text-xs py-3 rounded-xl">
                    Registration Closed
                  </div>
                ) : isPast && gallery.length > 0 ? (
                  <Link
                    href={`/gallery/${event.id}`}
                    className="block w-full text-center bg-secondary hover:bg-blue-900 text-white font-black uppercase tracking-widest text-xs py-3 rounded-xl shadow transition-all"
                  >
                    View Gallery
                  </Link>
                ) : null}

                {/* Back link */}
                <Link
                  href="/events"
                  className="flex items-center justify-center gap-1.5 text-xs font-bold text-gray-400 hover:text-gray-600 uppercase tracking-widest transition-colors"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  All Events
                </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  )
}
