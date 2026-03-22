'use client'

/**
 * GalleryUploadForm — Admin multi-file photo upload to gallery.
 * Uploads files client-side to Supabase Storage, then sends URLs to API.
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'
import FileUploadZone from '@/components/ui/FileUploadZone'
import type { Event } from '@/types'

interface GalleryUploadFormProps {
  events: Pick<Event, 'id' | 'title' | 'event_date'>[]
  preselectedEventId?: number
}

export default function GalleryUploadForm({ events, preselectedEventId }: GalleryUploadFormProps) {
  const router = useRouter()
  const { setFlash } = useAuthStore()

  const [selectedEventId, setSelectedEventId] = useState<string>(preselectedEventId?.toString() ?? '')
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'past'>('all')
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (files.length === 0) {
      setFlash({ type: 'error', message: 'Please select at least one image.' })
      return
    }
    if (!selectedEventId) {
      setFlash({ type: 'error', message: 'Please select an event.' })
      return
    }

    setUploading(true)
    setProgress(0)

    try {
      const supabase = createClient()
      const event_id = parseInt(selectedEventId)

      // Upload all files to Supabase Storage in parallel
      let completed = 0
      const uploaded = await Promise.all(
        files.map(async (file) => {
          const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
          const path = `gallery/${event_id}/${crypto.randomUUID()}.${ext}`
          const { error: uploadErr } = await supabase.storage
            .from('gallery')
            .upload(path, file, { upsert: false })

          if (uploadErr) throw new Error(`Failed to upload ${file.name}: ${uploadErr.message}`)

          const { data: urlData } = supabase.storage.from('gallery').getPublicUrl(path)
          completed++
          setProgress(Math.round((completed / files.length) * 100))
          return { image_url: urlData.publicUrl, title: file.name.replace(/\.[^.]+$/, '') }
        })
      )

      // Save image records to DB
      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_id, images: uploaded }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.message)

      setFlash({ type: 'success', message: `${uploaded.length} photo${uploaded.length !== 1 ? 's' : ''} uploaded!` })
      setFiles([])
      setProgress(0)
      router.push('/admin/gallery')
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Upload failed.' })
    } finally {
      setUploading(false)
    }
  }

  const inputCls = 'w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all bg-gray-50 focus:bg-white'
  const labelCls = 'block text-xs font-black text-gray-700 uppercase tracking-widest mb-2'

  return (
    <form onSubmit={handleUpload} className="space-y-6">
      {/* Event selector */}
      <div>
        <label className={labelCls}>Event Album</label>
        <div className="flex gap-2 mb-2">
          {(['all', 'upcoming', 'past'] as const).map(f => (
            <button
              key={f}
              type="button"
              onClick={() => setStatusFilter(f)}
              className={`px-3 py-1 text-xs font-bold rounded-lg border transition-all ${
                statusFilter === f
                  ? 'bg-secondary text-white border-secondary'
                  : 'bg-white text-gray-500 border-gray-200 hover:border-secondary hover:text-secondary'
              }`}
            >
              {f === 'all' ? 'All' : f === 'upcoming' ? 'Upcoming' : 'Past'}
            </button>
          ))}
        </div>
        <select
          value={selectedEventId}
          onChange={e => setSelectedEventId(e.target.value)}
          className={inputCls}
          required
        >
          <option value="">— Select an event —</option>
          {events
            .filter(ev => {
              if (statusFilter === 'all') return true
              const isPast = new Date(ev.event_date) < new Date()
              return statusFilter === 'past' ? isPast : !isPast
            })
            .map(ev => {
              const date = ev.event_date
                ? new Date(ev.event_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                : ''
              return (
                <option key={ev.id} value={ev.id}>{ev.title}{date ? ` — ${date}` : ''}</option>
              )
            })}
        </select>
      </div>

      {/* File drop zone */}
      <div>
        <label className={labelCls}>Photos</label>
        <FileUploadZone
          files={files}
          onFilesChange={setFiles}
          accept="image/png,image/jpeg,image/webp"
          maxSizeMB={2}
          multiple={true}
          preview={false}
          label="Drop photos here or click to browse"
          hint="PNG, JPEG, WebP — max 2 MB each"
        />
      </div>

      {/* Progress bar */}
      {uploading && (
        <div>
          <div className="flex justify-between text-xs font-bold text-gray-600 mb-1">
            <span>Uploading...</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-secondary h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Submit */}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={uploading || files.length === 0}
          className="flex-1 bg-secondary hover:bg-navy text-white font-black text-sm uppercase tracking-widest py-3 rounded-xl transition-all disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {uploading ? (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Upload {files.length > 0 ? `${files.length} Photo${files.length !== 1 ? 's' : ''}` : 'Photos'}
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/gallery')}
          className="px-6 py-3 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
