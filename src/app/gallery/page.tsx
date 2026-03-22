/**
 * Gallery Overview Page — GYAN 2.0
 * Replaces: public/gallery.php
 * Server Component: fetches events with gallery images from Supabase.
 * Pagination via ?page=N URL search param.
 */

import { createClient } from '@/lib/supabase/server'
import PageHero from '@/components/ui/PageHero'
import Pagination from '@/components/ui/Pagination'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import type { Event, GalleryImage } from '@/types'

export const metadata: Metadata = {
  title: 'Gallery — GYAN | Global Youth Alliance for Nepal',
  description:
    'Browse photo galleries from GYAN events — summits, community meetups, workshops, and more from around the world.',
}

interface EventWithImages extends Event {
  preview_images: GalleryImage[]
}

const ALBUMS_PER_PAGE = 6

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page: pageParam } = await searchParams
  const currentPage = Math.max(1, parseInt(pageParam ?? '1', 10) || 1)

  const supabase = await createClient()

  // Step 1: Get the IDs of events that have gallery images (lightweight — just IDs)
  const { data: imageEventIdsRaw } = await supabase
    .from('gallery_images')
    .select('event_id')

  const eventIdsWithImages = [
    ...new Set(
      (imageEventIdsRaw ?? [])
        .map(r => r.event_id)
        .filter((id): id is number => id != null)
    ),
  ]

  let eventsWithGallery: EventWithImages[] = []
  let totalPages = 1

  if (eventIdsWithImages.length > 0) {
    const from = (currentPage - 1) * ALBUMS_PER_PAGE
    const to = from + ALBUMS_PER_PAGE - 1

    // Step 2: Fetch only the current page of events that have galleries, with total count
    const { data: eventsRaw, count: total } = await supabase
      .from('events')
      .select(
        'id, title, slug, description, event_date, image_url, location, event_status, registration_enabled, registration_url, registration_deadline, posted_date, created_at',
        { count: 'exact' }
      )
      .in('id', eventIdsWithImages)
      .order('event_date', { ascending: false })
      .range(from, to)

    totalPages = Math.ceil((total ?? 0) / ALBUMS_PER_PAGE) || 1
    const pageEvents = (eventsRaw ?? []) as Event[]
    const pageEventIds = pageEvents.map(e => e.id)

    // Step 3: Fetch preview images only for the events on this page (not all images)
    let pageImages: GalleryImage[] = []
    if (pageEventIds.length > 0) {
      const { data: imagesRaw } = await supabase
        .from('gallery_images')
        .select('id, event_id, title, image_url, uploaded_at')
        .in('event_id', pageEventIds)
        .order('uploaded_at', { ascending: true })
      pageImages = (imagesRaw ?? []) as GalleryImage[]
    }

    // Group images by event_id and take first 4 per event (preview grid)
    const imagesByEvent = new Map<number, GalleryImage[]>()
    for (const img of pageImages) {
      const eventId = img.event_id
      if (eventId == null) continue
      if (!imagesByEvent.has(eventId)) imagesByEvent.set(eventId, [])
      const group = imagesByEvent.get(eventId)!
      if (group.length < 4) group.push(img)
    }

    // Attach preview images; only keep events that have images on this page
    eventsWithGallery = pageEvents
      .filter(event => imagesByEvent.has(event.id) && imagesByEvent.get(event.id)!.length > 0)
      .map(event => ({
        ...event,
        preview_images: imagesByEvent.get(event.id) ?? [],
      }))
  }

  return (
    <div className="min-h-screen">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <PageHero
        badge="Visual Stories"
        title="Gallery"
        subtitle="A visual journey through GYAN's events and community moments — from intimate gatherings to global summits."
      />

      {/* ── Gallery Albums ───────────────────────────────────── */}
      <section className="py-16 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {eventsWithGallery.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400 text-lg mb-2">No galleries yet.</p>
              <p className="text-gray-400 text-sm">Check back after upcoming events for photos!</p>
            </div>
          ) : (
            <>
              <div className="space-y-24">
                {eventsWithGallery.map((event, idx) => (
                  <div key={event.id}>
                    {/* Album header */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                      <div>
                        <span className="text-primary font-black uppercase tracking-widest text-xs mb-2 block">
                          {new Date(event.event_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </span>
                        <h2 className="text-2xl md:text-3xl font-black text-gray-900 uppercase tracking-tighter">
                          {event.title}
                        </h2>
                        {event.description && (
                          <p className="text-gray-500 mt-2 text-sm max-w-2xl line-clamp-2">
                            {event.description}
                          </p>
                        )}
                      </div>
                      <Link
                        href={`/gallery/${event.id}`}
                        className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs hover:text-red-700 transition-colors flex-shrink-0"
                      >
                        Explore Gallery
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </Link>
                    </div>

                    {/* Image grid */}
                    <Link href={`/gallery/${event.id}`} className="block">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 group cursor-pointer">
                        {event.preview_images.map((img, imgIdx) => (
                          <div
                            key={img.id}
                            className="relative overflow-hidden rounded-xl aspect-[4/3]"
                          >
                            <Image
                              src={img.image_url}
                              alt={img.title || `${event.title} photo ${imgIdx + 1}`}
                              fill
                              className="object-cover transform group-hover:scale-105 transition-transform duration-700"
                              sizes="(max-width: 768px) 50vw, 25vw"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                          </div>
                        ))}
                      </div>
                    </Link>

                    {/* Divider between albums (not after last) */}
                    {idx < eventsWithGallery.length - 1 && (
                      <div className="flex items-center gap-6 mt-16">
                        <div className="flex-1 h-px bg-gray-100" />
                        <span className="text-gray-300 text-xl">✦</span>
                        <div className="flex-1 h-px bg-gray-100" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                basePath="/gallery"
              />
            </>
          )}

        </div>
      </section>

    </div>
  )
}
