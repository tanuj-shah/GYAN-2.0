/**
 * Admin Gallery Upload Page
 * Replaces: public/admin/gallery-upload.php
 */

import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import GalleryUploadForm from '@/components/admin/GalleryUploadForm'

export const metadata: Metadata = { title: 'Upload Photos — Admin' }

export default async function AdminGalleryUploadPage({
  searchParams,
}: {
  searchParams: Promise<{ event_id?: string }>
}) {
  const { event_id } = await searchParams
  const supabase = await createClient()

  const { data: events } = await supabase
    .from('events')
    .select('id, title, event_date')
    .order('event_date', { ascending: false })

  const preselectedEventId = event_id ? parseInt(event_id) : undefined

  return (
    <div className="p-6 md:p-10 max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Link
            href="/admin/gallery"
            className="text-sm font-bold text-gray-400 hover:text-secondary transition-colors flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Gallery
          </Link>
        </div>
        <p className="text-xs font-black text-secondary uppercase tracking-widest mb-2">Admin Panel</p>
        <h1 className="text-3xl font-black text-gray-900">Upload Photos</h1>
        <p className="text-gray-500 mt-1 font-medium">Add photos to an event album.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <GalleryUploadForm
          events={events ?? []}
          preselectedEventId={preselectedEventId}
        />
      </div>
    </div>
  )
}
