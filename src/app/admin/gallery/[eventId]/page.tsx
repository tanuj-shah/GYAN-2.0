/**
 * Admin Gallery Per-Image Page
 * Replaces: public/admin/gallery.php
 * Server Component: fetches all images for an event, renders per-image management grid.
 */

import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import GalleryImageGrid from '@/components/admin/GalleryImageGrid'
import type { Event, GalleryImage } from '@/types'

interface Props {
  params: Promise<{ eventId: string }>
}

export const metadata: Metadata = { title: 'Manage Photos — Admin' }

export default async function AdminGalleryEventPage({ params }: Props) {
  const { eventId } = await params
  const supabase = await createClient()

  const [eventRes, imagesRes] = await Promise.all([
    supabase.from('events').select('id, title, event_date').eq('id', eventId).single(),
    supabase.from('gallery_images').select('*').eq('event_id', eventId).order('uploaded_at', { ascending: false }),
  ])

  if (!eventRes.data) notFound()

  const event = eventRes.data as Event
  const images = (imagesRes.data ?? []) as GalleryImage[]

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      {/* Back */}
      <div className="mb-6">
        <Link
          href="/admin/gallery"
          className="inline-flex items-center gap-2 text-xs font-black text-[#003893] hover:text-blue-800 uppercase tracking-widest transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Gallery
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-black text-[#003893] uppercase tracking-widest mb-2">Admin Panel</p>
          <h1 className="text-3xl font-black text-gray-900">Manage Photos</h1>
          <p className="text-gray-500 mt-1 font-medium">{event.title}</p>
        </div>
        <Link
          href={`/admin/gallery/upload?event_id=${event.id}`}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#003893] hover:bg-blue-900 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-colors w-fit"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Photos
        </Link>
      </div>

      {/* Photo count */}
      <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6">
        {images.length} {images.length === 1 ? 'Photo' : 'Photos'}
      </p>

      <GalleryImageGrid eventId={Number(eventId)} images={images} />
    </div>
  )
}
