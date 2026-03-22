'use client'

/**
 * BlogCreateForm — GYAN 2.0
 * Replaces: blog-create.php form logic
 * Handles title, excerpt, featured image upload, TipTap content editor.
 */

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import TipTapEditor from '@/components/ui/TipTapEditor'
import FileUploadZone from '@/components/ui/FileUploadZone'
import { useAuthStore } from '@/store/authStore'

interface Props {
  userId: string
}

export default function BlogCreateForm({ userId }: Props) {
  const router = useRouter()
  const setFlash = useAuthStore(s => s.setFlash)

  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [submitting, setSubmitting] = useState(false)

  // Reset form
  const resetForm = useCallback(() => {
    setTitle('')
    setExcerpt('')
    setContent('')
    setImageFiles([])
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!title.trim()) {
      setFlash({ type: 'error', message: 'Please enter a blog title.' })
      return
    }
    const stripped = content.replace(/<[^>]*>/g, '').trim()
    if (!stripped) {
      setFlash({ type: 'error', message: 'Please write some content for your blog.' })
      return
    }
    const wordCount = stripped.split(/\s+/).filter(Boolean).length
    if (wordCount > 500) {
      setFlash({ type: 'error', message: `Content exceeds the 500-word limit (currently ${wordCount} words). Please shorten it.` })
      return
    }

    setSubmitting(true)
    try {
      // Upload featured image client-side if provided
      let featuredImageUrl: string | null = null
      if (imageFiles.length > 0) {
        const file = imageFiles[0]
        const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
        const path = `${userId}/${crypto.randomUUID()}.${ext}`
        const supabase = createClient()
        const { error: uploadError } = await supabase.storage
          .from('blogs')
          .upload(path, file, { upsert: true })
        if (uploadError) throw new Error('Image upload failed: ' + uploadError.message)
        const { data: urlData } = supabase.storage.from('blogs').getPublicUrl(path)
        featuredImageUrl = urlData.publicUrl
      }

      // Submit to API
      const res = await fetch('/api/blog/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          excerpt: excerpt.trim() || null,
          content,
          featured_image: featuredImageUrl,
        }),
      })

      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.message ?? 'Submission failed.')
      }

      setFlash({ type: 'success', message: 'Story submitted for review! We\'ll notify you once it\'s approved.' })
      resetForm()
      router.refresh()
    } catch (err) {
      setFlash({ type: 'error', message: err instanceof Error ? err.message : 'Something went wrong.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
      {/* Card Header */}
      <div className="px-8 py-6 border-b border-gray-50">
        <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">New Story</h2>
        <p className="text-xs text-gray-400 mt-0.5">Your submission will be reviewed before publishing.</p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {/* Title */}
        <div>
          <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
            Blog Title <span className="text-primary">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="An inspiring headline..."
            maxLength={255}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-primary focus:outline-none text-gray-900 font-semibold placeholder-gray-300 transition-colors"
            required
          />
          <p className="text-xs text-gray-300 mt-1 text-right">{title.length}/255</p>
        </div>

        {/* Excerpt */}
        <div>
          <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
            Short Excerpt <span className="text-gray-300 font-normal">(optional)</span>
          </label>
          <textarea
            value={excerpt}
            onChange={e => setExcerpt(e.target.value)}
            placeholder="A brief summary shown in blog listings..."
            maxLength={300}
            rows={2}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-primary focus:outline-none text-gray-700 placeholder-gray-300 transition-colors resize-none"
          />
          <p className="text-xs text-gray-300 mt-1 text-right">{excerpt.length}/300</p>
        </div>

        {/* Featured Image */}
        <div>
          <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
            Featured Image <span className="text-gray-300 font-normal">(optional)</span>
          </label>
          <FileUploadZone
            files={imageFiles}
            onFilesChange={setImageFiles}
            accept="image/jpeg,image/png,image/webp"
            maxSizeMB={2}
            multiple={false}
            preview={true}
            label="Drop your cover image here"
            hint="JPG, PNG, WebP — max 2 MB"
          />
        </div>

        {/* Content Editor */}
        <div>
          <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
            Content <span className="text-primary">*</span>
          </label>
          <TipTapEditor
            content={content}
            onChange={setContent}
            placeholder="Start writing your story..."
            minHeight="320px"
          />
          {(() => {
            const wc = content.replace(/<[^>]*>/g, '').trim().split(/\s+/).filter(Boolean).length
            const isOver = wc > 500
            return (
              <p className={`text-xs mt-1 text-right ${isOver ? 'text-red-500 font-semibold' : 'text-gray-300'}`}>
                {wc}/500 words
              </p>
            )
          })()}
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-50">
          <p className="text-xs text-gray-400">
            All submissions are reviewed by our editorial team before publishing.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 bg-primary text-white font-black uppercase tracking-widest text-xs rounded-xl hover:bg-maroon disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {submitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit for Review'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
