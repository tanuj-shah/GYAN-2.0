'use client'

/**
 * ProposalForm — GYAN 2.0
 * Replaces: vision-2035.php form logic
 * Handles proposal submission with TipTap editor + file attachments.
 */

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import TipTapEditor from '@/components/ui/TipTapEditor'
import FileUploadZone from '@/components/ui/FileUploadZone'
import { useAuthStore } from '@/store/authStore'
import type { ProposalCategory, ProposalDelegation, ProposalAttachment } from '@/types'

interface Props {
  userId: string
}

const CATEGORIES: ProposalCategory[] = [
  'Policy Recommendations',
  'Local issue/grievance',
  'Technical solution',
  'Visionary Concept',
  'Other',
]

const DELEGATIONS: ProposalDelegation[] = [
  'Ministry of Finance',
  'National Planning Commission',
  'Municipality',
  'Local Level',
  'Other',
]

const PRIORITIES = [
  { value: 'Low', label: 'Low', color: 'border-green-400 bg-green-50 text-green-700', dot: 'bg-green-400' },
  { value: 'Medium', label: 'Medium', color: 'border-amber-400 bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  { value: 'High', label: 'High', color: 'border-red-500 bg-red-50 text-red-700', dot: 'bg-red-500' },
] as const

const MAX_WORDS = 600

export default function ProposalForm({ userId }: Props) {
  const router = useRouter()
  const setFlash = useAuthStore(s => s.setFlash)

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<ProposalCategory | ''>('')
  const [otherCategory, setOtherCategory] = useState('')
  const [delegation, setDelegation] = useState<ProposalDelegation | ''>('')
  const [otherDelegation, setOtherDelegation] = useState('')
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium')
  const [content, setContent] = useState('')
  const [wordCount, setWordCount] = useState(0)
  const [attachments, setAttachments] = useState<File[]>([])
  const [submitting, setSubmitting] = useState(false)

  const resetForm = useCallback(() => {
    setTitle('')
    setCategory('')
    setOtherCategory('')
    setDelegation('')
    setOtherDelegation('')
    setPriority('Medium')
    setContent('')
    setWordCount(0)
    setAttachments([])
  }, [])

  function handleWordCountChange(count: number) {
    setWordCount(count)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!title.trim()) return setFlash({ type: 'error', message: 'Please enter a proposal title.' })
    if (!category) return setFlash({ type: 'error', message: 'Please select a category.' })
    if (category === 'Other' && !otherCategory.trim()) return setFlash({ type: 'error', message: 'Please specify the category.' })
    if (!delegation) return setFlash({ type: 'error', message: 'Please select a target delegation.' })
    if (delegation === 'Other' && !otherDelegation.trim()) return setFlash({ type: 'error', message: 'Please specify the delegation.' })
    const stripped = content.replace(/<[^>]*>/g, '').trim()
    if (!stripped) return setFlash({ type: 'error', message: 'Please write your proposal text.' })
    if (wordCount > MAX_WORDS) return setFlash({ type: 'error', message: `Proposal exceeds ${MAX_WORDS} words. Please shorten it.` })

    setSubmitting(true)
    try {
      const supabase = createClient()

      // Upload attachments in parallel
      const uploadedAttachments: ProposalAttachment[] = await Promise.all(
        attachments.map(async (file): Promise<ProposalAttachment> => {
          const path = `${userId}/${crypto.randomUUID()}_${file.name.replace(/\s+/g, '_')}`
          const { error: uploadError } = await supabase.storage
            .from('vision2035')
            .upload(path, file)
          if (uploadError) throw new Error(`Failed to upload ${file.name}: ${uploadError.message}`)
          const { data: urlData } = supabase.storage.from('vision2035').getPublicUrl(path)
          return {
            name: file.name,
            stored_name: path,
            mime_type: file.type,
            size: file.size,
            url: urlData.publicUrl,
          }
        })
      )

      const res = await fetch('/api/vision2035/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          category,
          other_category: category === 'Other' ? otherCategory.trim() : null,
          delegation,
          other_delegation: delegation === 'Other' ? otherDelegation.trim() : null,
          priority,
          proposal_text: content,
          attachments: uploadedAttachments,
        }),
      })

      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.message ?? 'Submission failed.')

      setFlash({ type: 'success', message: 'Proposal submitted successfully! We\'ll review and forward it to the appropriate delegation.' })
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
      <div className="px-8 py-6 border-b border-gray-50">
        <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">New Proposal</h2>
        <p className="text-xs text-gray-400 mt-0.5">Max {MAX_WORDS} words. All submissions are reviewed before forwarding.</p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {/* Title */}
        <div>
          <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
            Proposal Title <span className="text-primary">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="A clear, concise title..."
            maxLength={255}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-primary focus:outline-none text-gray-900 font-semibold placeholder-gray-300 transition-colors"
            required
          />
        </div>

        {/* Category + Delegation (2-col) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Category */}
          <div>
            <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
              Category <span className="text-primary">*</span>
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as ProposalCategory)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-primary focus:outline-none text-gray-700 bg-white transition-colors"
              required
            >
              <option value="">Select category...</option>
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {category === 'Other' && (
              <input
                type="text"
                value={otherCategory}
                onChange={e => setOtherCategory(e.target.value)}
                placeholder="Specify category..."
                className="mt-2 w-full px-4 py-2 rounded-xl border-2 border-gray-100 focus:border-primary focus:outline-none text-gray-700 placeholder-gray-300 text-sm transition-colors"
              />
            )}
          </div>

          {/* Delegation */}
          <div>
            <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
              Target Delegation <span className="text-primary">*</span>
            </label>
            <select
              value={delegation}
              onChange={e => setDelegation(e.target.value as ProposalDelegation)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-primary focus:outline-none text-gray-700 bg-white transition-colors"
              required
            >
              <option value="">Select delegation...</option>
              {DELEGATIONS.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            {delegation === 'Other' && (
              <input
                type="text"
                value={otherDelegation}
                onChange={e => setOtherDelegation(e.target.value)}
                placeholder="Specify delegation..."
                className="mt-2 w-full px-4 py-2 rounded-xl border-2 border-gray-100 focus:border-primary focus:outline-none text-gray-700 placeholder-gray-300 text-sm transition-colors"
              />
            )}
          </div>
        </div>

        {/* Priority */}
        <div>
          <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-3">
            Priority Level <span className="text-primary">*</span>
          </label>
          <div className="flex gap-3">
            {PRIORITIES.map(p => (
              <label
                key={p.value}
                className={`flex-1 flex items-center gap-2 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all ${
                  priority === p.value ? p.color + ' border-2' : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200'
                }`}
              >
                <input
                  type="radio"
                  name="priority"
                  value={p.value}
                  checked={priority === p.value}
                  onChange={() => setPriority(p.value)}
                  className="sr-only"
                />
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${priority === p.value ? p.dot : 'bg-gray-300'}`} />
                <span className="text-xs font-black uppercase tracking-wider">{p.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Proposal Content */}
        <div>
          <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
            Proposal Text <span className="text-primary">*</span>
          </label>
          <TipTapEditor
            content={content}
            onChange={setContent}
            onWordCountChange={handleWordCountChange}
            maxWords={MAX_WORDS}
            placeholder="Describe your proposal in detail. Include background, problem statement, proposed solution, and expected outcomes..."
            minHeight="280px"
          />
        </div>

        {/* Attachments */}
        <div>
          <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">
            Supporting Documents <span className="text-gray-300 font-normal">(optional)</span>
          </label>
          <FileUploadZone
            files={attachments}
            onFilesChange={setAttachments}
            accept=".pdf,.xls,.xlsx,.csv,.png,.jpg,.jpeg"
            maxSizeMB={2}
            multiple={true}
            preview={false}
            label="Attach supporting documents"
            hint="PDF, Excel, CSV, Images — max 2 MB each"
          />
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-50">
          <p className="text-xs text-gray-400 max-w-xs">
            Proposals are reviewed by the GYAN team before being forwarded to the relevant delegation.
          </p>
          <button
            type="submit"
            disabled={submitting || wordCount > MAX_WORDS}
            className="px-8 py-3 bg-secondary text-white font-black uppercase tracking-widest text-xs rounded-xl hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {submitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit Proposal'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
