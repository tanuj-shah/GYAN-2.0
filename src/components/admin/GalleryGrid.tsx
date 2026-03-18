'use client'

/**
 * GalleryGrid — Admin gallery albums grid with hover actions.
 */

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import type { Event, GalleryImage } from '@/types'

interface AlbumData {
  event: Event
  images: GalleryImage[]
  coverUrl: string | null
  count: number
}

interface GalleryGridProps {
  albums: AlbumData[]
}

export default function GalleryGrid({ albums: initialAlbums }: GalleryGridProps) {
  const [albums, setAlbums] = useState(initialAlbums)
  const [loading, setLoading] = useState<Record<number, boolean>>({})
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const { setFlash } = useAuthStore()

  async function handleDeleteAlbum(eventId: number) {
    setLoading(l => ({ ...l, [eventId]: true }))
    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'album', event_id: eventId }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setAlbums(a => a.filter(x => x.event.id !== eventId))
      setConfirmDelete(null)
      setFlash({ type: 'success', message: 'Album deleted.' })
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
    } finally {
      setLoading(l => ({ ...l, [eventId]: false }))
    }
  }

  if (albums.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center">
        <svg className="w-16 h-16 mx-auto text-gray-200 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-gray-400 font-medium">No gallery albums yet.</p>
        <Link href="/admin/gallery/upload" className="mt-4 inline-block text-sm font-bold text-secondary hover:underline">
          Upload the first album →
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {albums.map(({ event, coverUrl, count }) => (
        <div key={event.id} className="group relative bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all">
          {/* Cover image */}
          <div className="relative aspect-video bg-gray-100">
            {coverUrl ? (
              <Image src={coverUrl} alt={event.title} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <svg className="w-12 h-12 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}

            {/* Count badge */}
            <div className="absolute top-2 right-2 bg-black/60 text-white text-xs font-bold px-2 py-1 rounded-full">
              {count} {count === 1 ? 'photo' : 'photos'}
            </div>

            {/* Hover overlay actions */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 flex-wrap p-2">
              <Link
                href={`/admin/gallery/${event.id}`}
                className="px-3 py-2 bg-secondary text-white rounded-lg text-xs font-bold hover:bg-blue-900 transition-colors"
              >
                Manage Photos
              </Link>
              <Link
                href={`/admin/gallery/upload?event_id=${event.id}`}
                className="px-3 py-2 bg-white text-gray-900 rounded-lg text-xs font-bold hover:bg-gray-100 transition-colors"
              >
                Add Photos
              </Link>
              {confirmDelete === event.id ? (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleDeleteAlbum(event.id)}
                    disabled={loading[event.id]}
                    className="px-3 py-2 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 disabled:opacity-50"
                  >
                    Confirm Delete
                  </button>
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30"
                  >
                    ✗
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(event.id)}
                  className="px-3 py-2 bg-red-600/80 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-colors"
                >
                  Delete Album
                </button>
              )}
            </div>
          </div>

          {/* Card footer */}
          <div className="p-4">
            <h3 className="font-black text-gray-900 text-sm truncate">{event.title}</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {event.event_date ? new Date(event.event_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : ''}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
