'use client'

/**
 * GalleryImageGrid — Per-image management grid for admin.
 * Shows each photo with a delete button on hover.
 */

import { useState } from 'react'
import Image from 'next/image'
import { useAuthStore } from '@/store/authStore'
import type { GalleryImage } from '@/types'

interface Props {
  eventId: number
  images: GalleryImage[]
}

export default function GalleryImageGrid({ eventId, images: initialImages }: Props) {
  const [images, setImages] = useState(initialImages)
  const [loading, setLoading] = useState<Record<number, boolean>>({})
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const { setFlash } = useAuthStore()

  async function handleDeleteImage(imageId: number) {
    setLoading(l => ({ ...l, [imageId]: true }))
    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'image', image_id: imageId }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)
      setImages(imgs => imgs.filter(img => img.id !== imageId))
      setConfirmDelete(null)
      setFlash({ type: 'success', message: 'Photo deleted.' })
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
    } finally {
      setLoading(l => ({ ...l, [imageId]: false }))
    }
  }

  if (images.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center">
        <svg className="w-16 h-16 mx-auto text-gray-200 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-gray-400 font-medium">No photos in this album yet.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {images.map(img => (
        <div key={img.id} className="group relative aspect-square bg-gray-100 rounded-2xl overflow-hidden">
          <Image
            src={img.image_url}
            alt={img.title || `Photo ${img.id}`}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-3">
            {img.title && (
              <p className="text-white text-xs font-medium text-center line-clamp-2">{img.title}</p>
            )}
            {confirmDelete === img.id ? (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleDeleteImage(img.id)}
                  disabled={loading[img.id]}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg disabled:opacity-50 transition-colors"
                >
                  {loading[img.id] ? '…' : 'Confirm'}
                </button>
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="p-1.5 bg-white/20 text-white rounded-lg hover:bg-white/30 text-xs"
                >
                  ✗
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(img.id)}
                className="px-3 py-1.5 bg-red-600/80 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
