'use client'

/**
 * FileUploadZone — Drag-and-drop file upload component.
 * Used in Blog Create (single image) and Vision 2035 (multiple docs).
 * Replaces: PHP file upload handling in blog-create.php / vision-2035.php.
 */

import { useRef, useState, useCallback } from 'react'
import { formatFileSize } from '@/lib/utils'

interface FileUploadZoneProps {
  files: File[]
  onFilesChange: (files: File[]) => void
  accept?: string
  maxSizeMB?: number
  multiple?: boolean
  preview?: boolean   // Show image preview for single image
  label?: string
  hint?: string
}

export default function FileUploadZone({
  files,
  onFilesChange,
  accept,
  maxSizeMB = 2,
  multiple = false,
  preview = false,
  label = 'Click to upload or drag and drop',
  hint,
}: FileUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const maxSizeBytes = maxSizeMB * 1024 * 1024

  // Parse the accept prop into a list of allowed MIME types and extensions
  // for validating drag-and-drop files (file picker enforces accept natively)
  const isAcceptedType = useCallback((file: File): boolean => {
    if (!accept) return true
    const acceptItems = accept.split(',').map(s => s.trim().toLowerCase())
    for (const item of acceptItems) {
      // Wildcard MIME type (e.g., "image/*")
      if (item.endsWith('/*') && file.type.startsWith(item.replace('/*', '/'))) return true
      // Exact MIME type (e.g., "application/pdf")
      if (item.includes('/') && file.type === item) return true
      // File extension (e.g., ".pdf", ".xlsx")
      if (item.startsWith('.') && file.name.toLowerCase().endsWith(item)) return true
    }
    return false
  }, [accept])

  const processFiles = useCallback((newFiles: FileList | null) => {
    if (!newFiles || newFiles.length === 0) return
    const validFiles: File[] = []
    const newErrors: string[] = []

    Array.from(newFiles).forEach(file => {
      if (!isAcceptedType(file)) {
        newErrors.push(`"${file.name}" is not an accepted file type`)
        return
      }
      if (file.size > maxSizeBytes) {
        newErrors.push(`"${file.name}" exceeds ${maxSizeMB}MB limit`)
        return
      }
      validFiles.push(file)
    })

    setErrors(newErrors)

    if (validFiles.length === 0) return

    const updated = multiple ? [...files, ...validFiles] : [validFiles[0]]
    onFilesChange(updated)

    // Preview for single image
    if (preview && !multiple && validFiles[0].type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = e => setPreviewUrl(e.target?.result as string)
      reader.readAsDataURL(validFiles[0])
    }
  }, [files, maxSizeBytes, maxSizeMB, multiple, onFilesChange, preview, isAcceptedType])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    processFiles(e.dataTransfer.files)
  }, [processFiles])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files)
    // Reset input so same file can be re-selected
    if (inputRef.current) inputRef.current.value = ''
  }, [processFiles])

  const removeFile = (index: number) => {
    const updated = files.filter((_, i) => i !== index)
    onFilesChange(updated)
    if (index === 0 && preview) setPreviewUrl(null)
  }

  // Show preview if single image file is selected
  const showPreview = preview && !multiple && files.length > 0

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? 'border-primary bg-red-50'
            : 'border-gray-200 hover:border-primary hover:bg-gray-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          className="hidden"
        />

        {showPreview && previewUrl ? (
          /* Image preview */
          <div className="relative">
            <img
              src={previewUrl}
              alt="Preview"
              className="max-h-48 mx-auto rounded-xl object-contain"
            />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/40 rounded-xl">
              <span className="text-white text-sm font-bold">Change Image</span>
            </div>
          </div>
        ) : (
          /* Upload prompt */
          <>
            <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-2xl flex items-center justify-center">
              <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-sm font-bold text-gray-600">{label}</p>
            {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
            <p className="text-xs text-gray-400 mt-1">Max {maxSizeMB}MB{accept ? ` · ${accept}` : ''}</p>
          </>
        )}
      </div>

      {/* Error messages */}
      {errors.map((err, i) => (
        <p key={i} className="text-xs text-red-500 font-medium">{err}</p>
      ))}

      {/* File list (for multiple files) */}
      {multiple && files.length > 0 && (
        <ul className="space-y-2">
          {files.map((file, i) => (
            <li key={i} className="flex items-center justify-between gap-3 px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center gap-2 min-w-0">
                <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-sm text-gray-700 font-medium truncate">{file.name}</span>
                <span className="text-xs text-gray-400 flex-shrink-0">{formatFileSize(file.size)}</span>
              </div>
              <button
                type="button"
                onClick={() => removeFile(i)}
                className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0"
                aria-label="Remove file"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Single file name (non-preview) */}
      {!multiple && !preview && files.length > 0 && (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-100">
          <div className="flex items-center gap-2 min-w-0">
            <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="text-sm text-gray-700 font-medium truncate">{files[0].name}</span>
            <span className="text-xs text-gray-400">{formatFileSize(files[0].size)}</span>
          </div>
          <button
            type="button"
            onClick={() => removeFile(0)}
            className="text-gray-300 hover:text-red-500 transition-colors"
            aria-label="Remove file"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}
