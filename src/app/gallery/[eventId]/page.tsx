/**
 * Event Gallery Page — GYAN 2.0
 * Replaces: public/event-gallery.php?id=X
 * Server Component + GalleryLightbox client component.
 */

import { createClient } from '@/lib/supabase/server'
import GalleryLightbox from '@/components/gallery/GalleryLightbox'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { Event, GalleryImage } from '@/types'

interface Props {
  params: Promise<{ eventId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { eventId } = await params
  const supabase = await createClient()
  const { data: event } = await supabase
    .from('events')
    .select('title')
    .eq('id', eventId)
    .single()

  if (!event) return { title: 'Gallery Not Found — GYAN' }

  return {
    title: `${event.title} Gallery — GYAN`,
    description: `View photos from the ${event.title} event.`,
  }
}

export default async function EventGalleryPage({ params }: Props) {
  const { eventId } = await params
  const supabase = await createClient()

  const { data: eventRaw } = await supabase
    .from('events')
    .select('id, title, description, event_date, slug')
    .eq('id', eventId)
    .single()

  if (!eventRaw) notFound()

  const event = eventRaw as Pick<Event, 'id' | 'title' | 'description' | 'event_date' | 'slug'>

  const { data: imagesRaw } = await supabase
    .from('gallery_images')
    .select('*')
    .eq('event_id', eventId)
    .order('uploaded_at', { ascending: true })

  const images = (imagesRaw ?? []) as GalleryImage[]

  return (
    <div className="min-h-screen py-12 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Breadcrumb ─────────────────────────────────────── */}
        <nav className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-10">
          <Link href="/gallery" className="hover:text-[#DC143C] transition-colors">Gallery</Link>
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-gray-600 truncate max-w-xs">{event.title}</span>
        </nav>

        {/* ── Header ─────────────────────────────────────────── */}
        <div className="mb-12">
          <span className="text-[#DC143C] font-black uppercase tracking-widest text-xs mb-3 block">
            {new Date(event.event_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 uppercase tracking-tighter mb-4">
            {event.title}
          </h1>
          {event.description && (
            <p className="text-gray-500 max-w-3xl leading-relaxed">{event.description.slice(0, 200)}</p>
          )}
          <div className="flex items-center gap-4 mt-4">
            <span className="text-xs font-black text-gray-400 uppercase tracking-widest">
              {images.length} {images.length === 1 ? 'Photo' : 'Photos'}
            </span>
            {event.slug && (
              <>
                <span className="text-gray-300">·</span>
                <Link
                  href={`/events/${event.slug}`}
                  className="text-xs font-black text-[#003893] hover:text-blue-800 uppercase tracking-widest transition-colors"
                >
                  View Event →
                </Link>
              </>
            )}
          </div>
        </div>

        {/* ── Lightbox Grid ──────────────────────────────────── */}
        <GalleryLightbox images={images} />

        {/* ── Back link ──────────────────────────────────────── */}
        <div className="mt-16 pt-8 border-t border-gray-100">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 text-[#DC143C] font-black uppercase tracking-widest text-xs hover:text-red-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Gallery
          </Link>
        </div>

      </div>
    </div>
  )
}
