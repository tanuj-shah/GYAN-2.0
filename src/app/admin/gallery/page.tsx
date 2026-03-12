/**
 * Admin Gallery Albums Page
 * Replaces: public/admin/gallery-list.php
 */

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import GalleryGrid from '@/components/admin/GalleryGrid'
import type { GalleryImage, Event } from '@/types'

export const metadata: Metadata = { title: 'Gallery Management — Admin' }

type EventWithImages = Event & { gallery_images: GalleryImage[] }

export default async function AdminGalleryPage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('events')
    .select('*, gallery_images(id, image_url, title, event_id, uploaded_at)')
    .order('event_date', { ascending: false })

  const rows = (data ?? []) as unknown as EventWithImages[]

  const albums = rows.map(ev => ({
    event: ev as Event,
    images: ev.gallery_images ?? [],
    coverUrl: ev.gallery_images?.[0]?.image_url ?? null,
    count: ev.gallery_images?.length ?? 0,
  })).filter(a => a.count > 0)

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black text-[#003893] uppercase tracking-widest mb-2">Admin Panel</p>
          <h1 className="text-3xl font-black text-gray-900">Gallery Management</h1>
          <p className="text-gray-500 mt-1 font-medium">
            {albums.length} album{albums.length !== 1 ? 's' : ''} with photos.
          </p>
        </div>
        <Link
          href="/admin/gallery/upload"
          className="flex items-center gap-2 bg-[#003893] hover:bg-[#002060] text-white text-sm font-black px-5 py-3 rounded-xl transition-colors flex-shrink-0"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          Upload Photos
        </Link>
      </div>

      <GalleryGrid albums={albums} />
    </div>
  )
}
