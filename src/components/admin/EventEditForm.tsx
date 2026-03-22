'use client'

/**
 * EventEditForm — Admin form to edit an existing event.
 * Pre-populated from the event prop. Uploads new cover image if provided.
 */

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'
import FileUploadZone from '@/components/ui/FileUploadZone'
import type { Event } from '@/types'

interface EventEditFormProps {
  event: Event
}

// Convert a UTC ISO string to a datetime-local input value (local time)
function utcToLocalInput(utcStr: string): string {
  const d = new Date(utcStr)
  const localMs = d.getTime() - d.getTimezoneOffset() * 60000
  return new Date(localMs).toISOString().slice(0, 16)
}

// Convert a datetime-local input value (local time) to UTC ISO string
function localToUTC(localStr: string): string {
  if (!localStr) return localStr
  return new Date(localStr).toISOString()
}

export default function EventEditForm({ event }: EventEditFormProps) {
  const router = useRouter()
  const { setFlash } = useAuthStore()

  const [title, setTitle] = useState(event.title)
  const [description, setDescription] = useState(event.description)
  const [eventDate, setEventDate] = useState(
    event.event_date ? utcToLocalInput(event.event_date) : ''
  )
  const [postedDate, setPostedDate] = useState(
    event.posted_date ? utcToLocalInput(event.posted_date) : utcToLocalInput(new Date().toISOString())
  )
  const [location, setLocation] = useState(event.location ?? '')
  const [registrationEnabled, setRegistrationEnabled] = useState(event.registration_enabled ?? false)
  const [registrationUrl, setRegistrationUrl] = useState(event.registration_url ?? '')
  const [registrationDeadline, setRegistrationDeadline] = useState(
    event.registration_deadline ? utcToLocalInput(event.registration_deadline) : ''
  )
  const [coverFiles, setCoverFiles] = useState<File[]>([])
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      let image_url: string | undefined = event.image_url ?? undefined

      // Upload new cover image if user picked one
      if (coverFiles[0]) {
        const file = coverFiles[0]
        const supabase = createClient()
        const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
        const path = `events/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
        const { error: uploadErr } = await supabase.storage.from('events').upload(path, file, { upsert: false })
        if (uploadErr) throw new Error('Image upload failed: ' + uploadErr.message)
        const { data: urlData } = supabase.storage.from('events').getPublicUrl(path)
        image_url = urlData.publicUrl
      }

      const res = await fetch(`/api/admin/events/${event.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          event_date: localToUTC(eventDate),
          posted_date: localToUTC(postedDate),
          location: location.trim() || null,
          image_url,
          registration_enabled: registrationEnabled,
          registration_url: registrationEnabled ? registrationUrl.trim() : null,
          registration_deadline: registrationEnabled && registrationDeadline ? localToUTC(registrationDeadline) : null,
        }),
      })

      const data = await res.json()
      if (!data.success) throw new Error(data.message)

      setFlash({ type: 'success', message: 'Event updated successfully!' })
      router.push('/admin/events')
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Failed to update event.' })
    } finally {
      setSubmitting(false)
    }
  }

  const inputCls = 'w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all bg-gray-50 focus:bg-white'
  const labelCls = 'block text-xs font-black text-gray-700 uppercase tracking-widest mb-2'

  return (
    <div className="max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className={labelCls}>Event Title *</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)}
            className={inputCls} required maxLength={250} />
          <p className="text-xs text-gray-300 mt-1 text-right">{title.length}/250</p>
        </div>

        <div>
          <label className={labelCls}>Description *</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)}
            rows={5} className={inputCls} required />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Event Date & Time *</label>
            <input type="datetime-local" value={eventDate} onChange={e => setEventDate(e.target.value)}
              className={inputCls} required />
          </div>
          <div>
            <label className={labelCls}>Posted Date</label>
            <input type="datetime-local" value={postedDate} onChange={e => setPostedDate(e.target.value)}
              className={inputCls} />
          </div>
        </div>

        <div>
          <label className={labelCls}>Location</label>
          <input type="text" value={location} onChange={e => setLocation(e.target.value)}
            className={inputCls} placeholder="Kathmandu, Nepal or Online" />
        </div>

        <div>
          <label className="flex items-center gap-3 cursor-pointer">
            <div className="relative">
              <input type="checkbox" checked={registrationEnabled}
                onChange={e => setRegistrationEnabled(e.target.checked)} className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary" />
            </div>
            <span className="text-sm font-bold text-gray-700">Enable Registration</span>
          </label>
        </div>

        {registrationEnabled && (
          <div className="space-y-4 pl-4 border-l-2 border-secondary/20">
            <div>
              <label className={labelCls}>Registration URL *</label>
              <input type="url" value={registrationUrl} onChange={e => setRegistrationUrl(e.target.value)}
                className={inputCls} required={registrationEnabled} />
            </div>
            <div>
              <label className={labelCls}>Registration Deadline</label>
              <input type="datetime-local" value={registrationDeadline}
                onChange={e => setRegistrationDeadline(e.target.value)} className={inputCls} />
            </div>
          </div>
        )}

        {/* Current cover image */}
        {event.image_url && coverFiles.length === 0 && (
          <div>
            <label className={labelCls}>Current Cover Image</label>
            <div className="relative w-full h-40 rounded-xl overflow-hidden border border-gray-200">
              <Image src={event.image_url} alt={event.title} fill className="object-cover" />
            </div>
            <p className="text-xs text-gray-400 mt-1">Upload a new image below to replace it.</p>
          </div>
        )}

        <div>
          <label className={labelCls}>{event.image_url ? 'Replace Cover Image' : 'Cover Image'}</label>
          <FileUploadZone
            files={coverFiles}
            onFilesChange={setCoverFiles}
            accept="image/*"
            maxSizeMB={2}
            multiple={false}
            preview={true}
            label="Upload new cover image"
            hint="PNG, JPEG, WebP up to 2MB"
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-secondary hover:bg-navy text-white font-black text-sm uppercase tracking-widest py-3 rounded-xl transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={() => router.push('/admin/events')}
            className="px-6 py-3 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
