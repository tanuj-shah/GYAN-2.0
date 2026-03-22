'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import Link from 'next/link'
import type { GalleryImage } from '@/types'

interface Props {
  images: GalleryImage[]
  eventId: number
}

export default function EventGalleryPreview({ images, eventId }: Props) {
  const [selected, setSelected] = useState<number | null>(null)
  const touchStartX = useRef<number | null>(null)

  const close = useCallback(() => setSelected(null), [])
  const prev = useCallback(() => setSelected(i => i !== null ? (i - 1 + images.length) % images.length : null), [images.length])
  const next = useCallback(() => setSelected(i => i !== null ? (i + 1) % images.length : null), [images.length])

  useEffect(() => {
    if (selected === null) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, close, prev, next])

  // Lock body scroll when lightbox is open
  useEffect(() => {
    document.body.style.overflow = selected !== null ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [selected])

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX
  }
  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return
    const diff = touchStartX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 50) diff > 0 ? next() : prev()
    touchStartX.current = null
  }

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Gallery</h2>
        <Link
          href={`/gallery/${eventId}`}
          className="text-xs font-black text-primary hover:text-red-700 uppercase tracking-widest flex items-center gap-1"
        >
          View All
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </Link>
      </div>

      {/* Masonry grid */}
      <div className="columns-2 gap-3 space-y-3">
        {images.map((img, idx) => (
          <button
            key={img.id}
            onClick={() => setSelected(idx)}
            className="relative block w-full rounded-xl overflow-hidden group break-inside-avoid focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <Image
              src={img.image_url}
              alt={img.title || `Photo ${idx + 1}`}
              width={600}
              height={400}
              className="w-full object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
              <svg className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
              </svg>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox — portalled to document.body to bypass any ancestor CSS constraints */}
      {selected !== null && createPortal(
        <div
          style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 9999, background: 'rgba(0,0,0,0.96)' }}
          onClick={close}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Image fills the full overlay */}
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} onClick={e => e.stopPropagation()}>
            <Image
              src={images[selected].image_url}
              alt={images[selected].title || `Photo ${selected + 1}`}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>

          {/* Caption */}
          {images[selected].title && (
            <div className="absolute bottom-10 left-0 right-0 text-center px-16 z-10 pointer-events-none">
              <p className="text-white/80 text-sm font-medium">{images[selected].title}</p>
            </div>
          )}

          {/* Close */}
          <button onClick={close} className="absolute top-4 right-4 z-10 text-white hover:text-gray-300 p-2 bg-black/40 rounded-full" aria-label="Close">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Prev */}
          {images.length > 1 && (
            <button onClick={e => { e.stopPropagation(); prev() }} className="absolute left-3 top-1/2 -translate-y-1/2 z-10 text-white hover:text-gray-300 p-2 bg-black/40 rounded-full" aria-label="Previous">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}

          {/* Next */}
          {images.length > 1 && (
            <button onClick={e => { e.stopPropagation(); next() }} className="absolute right-3 top-1/2 -translate-y-1/2 z-10 text-white hover:text-gray-300 p-2 bg-black/40 rounded-full" aria-label="Next">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}

          {/* Counter */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 text-white/50 text-xs font-medium tracking-widest">
            {selected + 1} / {images.length}
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
