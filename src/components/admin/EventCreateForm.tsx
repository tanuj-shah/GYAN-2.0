'use client'

/**
 * EventCreateForm — Admin form to create a new event.
 * Uploads cover image to Supabase Storage client-side, then POSTs URL to API.
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'
import FileUploadZone from '@/components/ui/FileUploadZone'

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

export default function EventCreateForm() {
  const router = useRouter()
  const { setFlash } = useAuthStore()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [postedDate, setPostedDate] = useState(utcToLocalInput(new Date().toISOString()))
  const [location, setLocation] = useState('')
  const [registrationEnabled, setRegistrationEnabled] = useState(false)
  const [registrationUrl, setRegistrationUrl] = useState('')
  const [registrationDeadline, setRegistrationDeadline] = useState('')
  const [coverFiles, setCoverFiles] = useState<File[]>([])
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !description.trim() || !eventDate) {
      setFlash({ type: 'error', message: 'Title, description and event date are required.' })
      return
    }

    setSubmitting(true)
    try {
      let image_url: string | undefined

      // Upload cover image client-side if provided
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

      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          event_date: localToUTC(eventDate),
          posted_date: localToUTC(postedDate),
          location: location.trim() || undefined,
          image_url,
          registration_enabled: registrationEnabled,
          registration_url: registrationEnabled ? registrationUrl.trim() : undefined,
          registration_deadline: registrationEnabled && registrationDeadline ? localToUTC(registrationDeadline) : undefined,
        }),
      })

      const data = await res.json()
      if (!data.success) throw new Error(data.message)

      setFlash({ type: 'success', message: 'Event created successfully!' })
      // Reset form
      setTitle(''); setDescription(''); setEventDate(''); setLocation('')
      setRegistrationEnabled(false); setRegistrationUrl(''); setRegistrationDeadline('')
      setCoverFiles([])
      router.refresh()
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Failed to create event.' })
    } finally {
      setSubmitting(false)
    }
  }

  const inputCls = 'w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all bg-gray-50 focus:bg-white'
  const labelCls = 'block text-xs font-black text-gray-700 uppercase tracking-widest mb-2'

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
        <svg className="w-5 h-5 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add New Event
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Title */}
        <div>
          <label className={labelCls}>Event Title *</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)}
            className={inputCls} placeholder="Annual Global Youth Summit" required maxLength={250} />
          <p className="text-xs text-gray-300 mt-1 text-right">{title.length}/250</p>
        </div>

        {/* Description */}
        <div>
          <label className={labelCls}>Description *</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)}
            rows={4} className={inputCls} placeholder="Describe the event..." required />
        </div>

        {/* Date + Posted Date */}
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

        {/* Location */}
        <div>
          <label className={labelCls}>Location</label>
          <input type="text" value={location} onChange={e => setLocation(e.target.value)}
            className={inputCls} placeholder="Kathmandu, Nepal or Online" />
        </div>

        {/* Registration Toggle */}
        <div>
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={registrationEnabled}
                onChange={e => setRegistrationEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-secondary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary" />
            </div>
            <span className="text-sm font-bold text-gray-700">Enable Registration</span>
          </label>
        </div>

        {/* Conditional registration fields */}
        {registrationEnabled && (
          <div className="space-y-4 pl-4 border-l-2 border-secondary/20">
            <div>
              <label className={labelCls}>Registration URL *</label>
              <input type="url" value={registrationUrl} onChange={e => setRegistrationUrl(e.target.value)}
                className={inputCls} placeholder="https://forms.google.com/..." required={registrationEnabled} />
            </div>
            <div>
              <label className={labelCls}>Registration Deadline</label>
              <input type="datetime-local" value={registrationDeadline} onChange={e => setRegistrationDeadline(e.target.value)}
                className={inputCls} />
            </div>
          </div>
        )}

        {/* Cover Image */}
        <div>
          <label className={labelCls}>Cover Image</label>
          <FileUploadZone
            files={coverFiles}
            onFilesChange={setCoverFiles}
            accept="image/*"
            maxSizeMB={2}
            multiple={false}
            preview={true}
            label="Upload cover image"
            hint="PNG, JPEG, WebP up to 2MB"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-secondary hover:bg-navy text-white font-black text-sm uppercase tracking-widest py-3 rounded-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {submitting ? (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Event
            </>
          )}
        </button>
      </form>
    </div>
  )
}
