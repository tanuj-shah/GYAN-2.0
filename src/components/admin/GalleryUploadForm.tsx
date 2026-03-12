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
  events: Pick<Event, 'id' | 'title'>[]
  preselectedEventId?: number
}

export default function GalleryUploadForm({ events, preselectedEventId }: GalleryUploadFormProps) {
  const router = useRouter()
  const { setFlash } = useAuthStore()

  const [mode, setMode] = useState<'existing' | 'new'>(preselectedEventId ? 'existing' : 'existing')
  const [selectedEventId, setSelectedEventId] = useState<string>(preselectedEventId?.toString() ?? '')
  const [newEventTitle, setNewEventTitle] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (files.length === 0) {
      setFlash({ type: 'error', message: 'Please select at least one image.' })
      return
    }

    setUploading(true)
    setProgress(0)

    try {
      const supabase = createClient()
      let event_id: number

      if (mode === 'new') {
        if (!newEventTitle.trim()) {
          setFlash({ type: 'error', message: 'Please enter an event name.' })
          setUploading(false)
          return
        }
        // Create minimal event record
        const res = await fetch('/api/admin/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: newEventTitle.trim(),
            description: 'Gallery album',
            event_date: new Date().toISOString(),
          }),
        })
        const data = await res.json()
        if (!data.success) throw new Error(data.message)
        event_id = data.data.id
      } else {
        if (!selectedEventId) {
          setFlash({ type: 'error', message: 'Please select an event.' })
          setUploading(false)
          return
        }
        event_id = parseInt(selectedEventId)
      }

      // Upload each file to Supabase Storage
      const uploaded: Array<{ image_url: string; title: string }> = []
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
        const path = `gallery/${event_id}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
        const { error: uploadErr } = await supabase.storage
          .from('gallery')
          .upload(path, file, { upsert: false })

        if (uploadErr) throw new Error(`Failed to upload ${file.name}: ${uploadErr.message}`)

        const { data: urlData } = supabase.storage.from('gallery').getPublicUrl(path)
        uploaded.push({ image_url: urlData.publicUrl, title: file.name.replace(/\.[^.]+$/, '') })
        setProgress(Math.round(((i + 1) / files.length) * 100))
      }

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

  const inputCls = 'w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#003893]/20 focus:border-[#003893] transition-all bg-gray-50 focus:bg-white'
  const labelCls = 'block text-xs font-black text-gray-700 uppercase tracking-widest mb-2'

  return (
    <form onSubmit={handleUpload} className="space-y-6">
      {/* Event selector mode toggle */}
      <div>
        <label className={labelCls}>Event Album</label>
        <div className="flex gap-3 mb-4">
          {(['existing', 'new'] as const).map(m => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                mode === m
                  ? 'bg-[#003893] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {m === 'existing' ? 'Existing Event' : 'New Event'}
            </button>
          ))}
        </div>

        {mode === 'existing' ? (
          <select
            value={selectedEventId}
            onChange={e => setSelectedEventId(e.target.value)}
            className={inputCls}
            required
          >
            <option value="">— Select an event —</option>
            {events.map(ev => (
              <option key={ev.id} value={ev.id}>{ev.title}</option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            value={newEventTitle}
            onChange={e => setNewEventTitle(e.target.value)}
            className={inputCls}
            placeholder="Event name for new album"
            required={mode === 'new'}
          />
        )}
      </div>

      {/* File drop zone */}
      <div>
        <label className={labelCls}>Photos</label>
        <FileUploadZone
          files={files}
          onFilesChange={setFiles}
          accept="image/png,image/jpeg,image/webp"
          maxSizeMB={8}
          multiple={true}
          preview={false}
          label="Drop photos here or click to browse"
          hint="PNG, JPEG, WebP — max 8 MB each"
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
              className="bg-[#003893] h-2 rounded-full transition-all duration-300"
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
          className="flex-1 bg-[#003893] hover:bg-[#002060] text-white font-black text-sm uppercase tracking-widest py-3 rounded-xl transition-all disabled:opacity-60 flex items-center justify-center gap-2"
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
