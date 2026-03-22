'use client'

/**
 * GalleryLightbox — Fullscreen image lightbox with prev/next navigation.
 * Replaces the Alpine.js lightbox in event-gallery.php.
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import type { GalleryImage } from '@/types'

interface GalleryLightboxProps {
  images: GalleryImage[]
}

const PAGE_SIZE = 12

export default function GalleryLightbox({ images }: GalleryLightboxProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [page, setPage] = useState(1)
  const touchStartX = useRef<number | null>(null)

  const totalPages = Math.ceil(images.length / PAGE_SIZE)
  const pageImages = images.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const close = useCallback(() => setSelectedIndex(null), [])

  const prev = useCallback(() => {
    setSelectedIndex(i => (i !== null ? (i - 1 + images.length) % images.length : null))
  }, [images.length])

  const next = useCallback(() => {
    setSelectedIndex(i => (i !== null ? (i + 1) % images.length : null))
  }, [images.length])

  // Touch swipe navigation
  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return
    const diff = touchStartX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 50) {
      if (diff > 0) next()
      else prev()
    }
    touchStartX.current = null
  }

  // Keyboard navigation
  useEffect(() => {
    if (selectedIndex === null) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedIndex, close, prev, next])

  // Lock body scroll when lightbox is open
  useEffect(() => {
    document.body.style.overflow = selectedIndex !== null ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [selectedIndex])

  if (images.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400 text-lg">No photos in this gallery yet.</p>
      </div>
    )
  }

  return (
    <>
      {/* Image Grid — current page only */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {pageImages.map((img, idx) => {
          const globalIdx = (page - 1) * PAGE_SIZE + idx
          return (
            <button
              key={img.id}
              onClick={() => setSelectedIndex(globalIdx)}
              className="relative aspect-[4/5] overflow-hidden rounded-xl group cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <Image
                src={img.image_url}
                alt={img.title || `Gallery photo ${globalIdx + 1}`}
                fill
                className="object-cover transform group-hover:scale-110 transition-transform duration-500"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-end p-3">
                {img.title && (
                  <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity line-clamp-2">
                    {img.title}
                  </span>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl border border-gray-200 text-gray-500 hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-10 h-10 text-xs font-black rounded-xl transition-colors ${
                p === page
                  ? 'bg-royal text-white'
                  : 'border border-gray-200 text-gray-500 hover:border-royal hover:text-royal'
              }`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl border border-gray-200 text-gray-500 hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      )}

      {/* Lightbox — portalled to document.body to bypass any ancestor CSS constraints */}
      {selectedIndex !== null && createPortal(
        <div
          style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 9999, background: 'rgba(0,0,0,0.96)' }}
          onClick={close}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Close button */}
          <button
            onClick={close}
            className="absolute top-4 right-4 text-white hover:text-gray-300 z-10 p-2 bg-black/40 rounded-full"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Prev */}
          <button
            onClick={e => { e.stopPropagation(); prev() }}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 z-10 p-2 bg-black/40 rounded-full"
            aria-label="Previous"
          >
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Image — fills entire viewport */}
          <div
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
            onClick={e => e.stopPropagation()}
          >
            <Image
              src={images[selectedIndex].image_url}
              alt={images[selectedIndex].title || `Photo ${selectedIndex + 1}`}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>

          {/* Caption */}
          {images[selectedIndex].title && (
            <div className="absolute bottom-10 left-0 right-0 text-center px-4 md:px-16 z-10 pointer-events-none">
              <p className="text-white/80 text-sm font-medium">{images[selectedIndex].title}</p>
            </div>
          )}

          {/* Next */}
          <button
            onClick={e => { e.stopPropagation(); next() }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 z-10 p-2 bg-black/40 rounded-full"
            aria-label="Next"
          >
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Counter */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 text-white/50 text-xs font-medium tracking-widest">
            {selectedIndex + 1} / {images.length}
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
