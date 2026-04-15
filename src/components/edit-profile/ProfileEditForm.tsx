'use client'

/**
 * ProfileEditForm — Client component for editing user profile.
 * Replaces: edit_profile.php form + api/profile/update.php
 */

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'
import { isValidHttpUrl } from '@/lib/utils'
import type { Profile } from '@/types'

interface ProfileEditFormProps {
  profile: Profile
  userId: string
}

export default function ProfileEditForm({ profile, userId }: ProfileEditFormProps) {
  const router = useRouter()
  const { setFlash } = useAuthStore()
  const photoInputRef = useRef<HTMLInputElement>(null)

  const [isLoading, setIsLoading] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(profile.photo_url)
  const [bioLength, setBioLength] = useState(profile.bio?.length ?? 0)

  const [form, setForm] = useState({
    full_name: profile.full_name ?? '',
    country: profile.country ?? '',
    profession: profile.profession ?? '',
    skills: profile.skills?.join(', ') ?? '',
    bio: profile.bio ?? '',
    is_public: profile.is_public ?? true,
    facebook: (profile.social_links as Record<string, string> | null)?.facebook ?? '',
    linkedin: (profile.social_links as Record<string, string> | null)?.linkedin ?? '',
    twitter: (profile.social_links as Record<string, string> | null)?.twitter ?? '',
  })

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 1 * 1024 * 1024) {
      setFlash({ type: 'error', message: 'Photo must be under 1MB.' })
      return
    }

    setPhotoFile(file)
    const reader = new FileReader()
    reader.onload = ev => setPhotoPreview(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)

    try {
      let photoUrl = profile.photo_url

      // Upload photo to Supabase Storage if changed
      if (photoFile) {
        const supabase = createClient()
        const ext = photoFile.name.split('.').pop()?.toLowerCase() || 'jpg'
        const path = `${userId}/photo.${ext}`
        const { error: uploadError } = await supabase.storage
          .from('profiles')
          .upload(path, photoFile, { upsert: true, contentType: photoFile.type })

        if (uploadError) {
          setFlash({ type: 'error', message: 'Failed to upload photo. Please try again.' })
          setIsLoading(false)
          return
        }

        const { data: urlData } = supabase.storage.from('profiles').getPublicUrl(path)
        photoUrl = urlData.publicUrl
      }

      // Validate social URLs (reject javascript:, data:, etc.)
      const socialFields = [
        { key: 'facebook', value: form.facebook },
        { key: 'linkedin', value: form.linkedin },
        { key: 'twitter', value: form.twitter },
      ]
      for (const { key, value } of socialFields) {
        if (value.trim() && !isValidHttpUrl(value.trim())) {
          setFlash({ type: 'error', message: `Invalid URL for ${key}. Please enter a valid http:// or https:// URL.` })
          setIsLoading(false)
          return
        }
      }

      // POST to API route
      const res = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: form.full_name.trim(),
          country: form.country.trim(),
          profession: form.profession.trim(),
          skills: form.skills.trim(),
          bio: form.bio.trim(),
          is_public: form.is_public,
          photo_url: photoUrl,
          social_links: {
            facebook: form.facebook.trim() || null,
            linkedin: form.linkedin.trim() || null,
            twitter: form.twitter.trim() || null,
          },
        }),
      })

      const data = await res.json()
      if (!data.success) {
        setFlash({ type: 'error', message: data.message || 'Failed to update profile.' })
        return
      }

      setFlash({ type: 'success', message: 'Profile updated successfully!' })
      router.refresh()
    } catch {
      setFlash({ type: 'error', message: 'An unexpected error occurred.' })
    } finally {
      setIsLoading(false)
    }
  }

  const inputClass = 'block w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm'
  const labelClass = 'block text-xs font-bold text-gray-700 uppercase tracking-widest mb-2'

  return (
    <form onSubmit={handleSubmit} className="space-y-0">

      {/* ── Personal Information ────────────────────────────── */}
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden mb-6">
        <div className="px-8 py-5 border-b border-gray-50 flex items-center gap-3">
          <div className="w-10 h-10 bg-red-50 rounded-2xl flex items-center justify-center">
            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest">Personal Information</h2>
        </div>
        <div className="px-8 py-6 grid md:grid-cols-2 gap-6">
          {/* Full Name */}
          <div>
            <label htmlFor="full_name" className={labelClass}>Full Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <input id="full_name" type="text" required value={form.full_name}
                onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                className={inputClass} placeholder="Your full name" />
            </div>
          </div>

          {/* Country */}
          <div>
            <label htmlFor="country" className={labelClass}>Country</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <input id="country" type="text" value={form.country}
                onChange={e => setForm(f => ({ ...f, country: e.target.value }))}
                className={inputClass} placeholder="Your country" />
            </div>
          </div>

          {/* Photo Upload */}
          <div className="md:col-span-2">
            <label className={labelClass}>Profile Photo</label>
            <div className="flex items-center gap-6">
              {/* Current/preview */}
              <div className="relative">
                {photoPreview ? (
                  <Image src={photoPreview} alt="Profile" width={80} height={80}
                    className="w-20 h-20 rounded-2xl object-cover ring-2 ring-primary/20" />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-maroon flex items-center justify-center">
                    <span className="text-white font-black text-2xl">
                      {form.full_name.charAt(0).toUpperCase() || 'G'}
                    </span>
                  </div>
                )}
              </div>
              <div>
                <input ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange} className="hidden" />
                <button type="button" onClick={() => photoInputRef.current?.click()}
                  className="px-6 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:border-primary hover:text-primary transition-all">
                  Change Photo
                </button>
                <p className="text-xs text-gray-400 mt-1.5">JPG, PNG or WebP — Max 1MB</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Professional Information ────────────────────────── */}
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden mb-6">
        <div className="px-8 py-5 border-b border-gray-50 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-50 rounded-2xl flex items-center justify-center">
            <svg className="w-5 h-5 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest">Professional Information</h2>
        </div>
        <div className="px-8 py-6 space-y-6">
          {/* Profession */}
          <div>
            <label htmlFor="profession" className={labelClass}>Profession</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <input id="profession" type="text" value={form.profession}
                onChange={e => setForm(f => ({ ...f, profession: e.target.value }))}
                className={inputClass} placeholder="e.g. Software Engineer, Researcher" />
            </div>
          </div>

          {/* Skills */}
          <div>
            <label htmlFor="skills" className={labelClass}>Skills</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <input id="skills" type="text" value={form.skills}
                onChange={e => setForm(f => ({ ...f, skills: e.target.value }))}
                className={inputClass} placeholder="e.g. React, Python, Leadership (comma-separated)" />
            </div>
          </div>

          {/* Bio */}
          <div>
            <label htmlFor="bio" className={labelClass}>Public Bio</label>
            <div className="relative">
              <textarea id="bio" rows={3} maxLength={100} value={form.bio}
                onChange={e => { setForm(f => ({ ...f, bio: e.target.value })); setBioLength(e.target.value.length) }}
                className="block w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm resize-none"
                placeholder="A short bio about yourself (max 100 characters)" />
              <span className="absolute bottom-3 right-4 text-xs text-gray-400">{bioLength}/100</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Social Profiles ─────────────────────────────────── */}
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden mb-6">
        <div className="px-8 py-5 border-b border-gray-50 flex items-center gap-3">
          <div className="w-10 h-10 bg-green-50 rounded-2xl flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </div>
          <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest">Social Profiles</h2>
        </div>
        <div className="px-8 py-6 space-y-4">
          {[
            { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/yourprofile', icon: 'M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z' },
            { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/yourprofile', icon: 'M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z M4 6a2 2 0 100-4 2 2 0 000 4z' },
            { key: 'twitter', label: 'Twitter / X', placeholder: 'https://twitter.com/yourhandle', icon: 'M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z' },
          ].map(({ key, label, placeholder, icon }) => (
            <div key={key}>
              <label htmlFor={key} className={labelClass}>{label}</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
                  </svg>
                </div>
                <input id={key} type="url" value={(form as unknown as Record<string, string>)[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className={inputClass} placeholder={placeholder} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Settings ────────────────────────────────────────── */}
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden mb-8">
        <div className="px-8 py-5 border-b border-gray-50 flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center">
            <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest">Settings</h2>
        </div>
        <div className="px-8 py-6">
          <label className="flex items-center gap-4 cursor-pointer">
            <div className="relative">
              <input type="checkbox" className="sr-only peer" checked={form.is_public}
                onChange={e => setForm(f => ({ ...f, is_public: e.target.checked }))} />
              <div className="w-12 h-6 bg-gray-200 peer-checked:bg-primary rounded-full transition-colors" />
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-6 shadow" />
            </div>
            <div>
              <span className="text-sm font-bold text-gray-900">Public Profile</span>
              <p className="text-xs text-gray-400 mt-0.5">Show your profile in the Community Directory</p>
            </div>
          </label>
        </div>
      </div>

      {/* ── Actions ─────────────────────────────────────────── */}
      <div className="flex gap-4">
        <button type="submit" disabled={isLoading}
          className="flex items-center gap-2 bg-primary hover:bg-red-700 disabled:opacity-60 text-white font-black uppercase tracking-widest text-xs px-10 py-4 rounded-2xl shadow-lg transition-all">
          {isLoading ? (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : null}
          Save Changes
        </button>
        <button type="button" onClick={() => router.back()}
          className="px-10 py-4 border border-gray-200 text-gray-600 font-black uppercase tracking-widest text-xs rounded-2xl hover:border-gray-400 transition-all">
          Cancel
        </button>
      </div>
    </form>
  )
}
