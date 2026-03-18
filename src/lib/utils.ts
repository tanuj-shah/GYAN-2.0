/**
 * GYAN Utility Functions
 * Replaces: includes/functions.php (sanitize, slugify, formatDate, etc.)
 */

import { format, formatDistanceToNow, isPast } from 'date-fns'

// ─── String Utilities ──────────────────────────────────────────────────────

/**
 * Convert text to URL-friendly slug.
 * Replaces: slugify() in includes/functions.php
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')   // Remove non-word chars
    .replace(/[\s_-]+/g, '-')  // Replace spaces/underscores with hyphens
    .replace(/^-+|-+$/g, '')   // Trim hyphens
}

/**
 * Basic HTML-escape to prevent XSS in rendered output.
 * Replaces: sanitizeInput() / sanitize() in includes/functions.php
 */
export function sanitize(input: string): string {
  return input
    .trim()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

// ─── Date Utilities ────────────────────────────────────────────────────────

/**
 * Format a date string for display (e.g. "March 10, 2026")
 */
export function formatDate(dateStr: string): string {
  try {
    return format(new Date(dateStr), 'MMMM d, yyyy')
  } catch {
    return dateStr
  }
}

/**
 * Format with time and timezone (e.g. "March 10, 2026 at 3:00 PM EST")
 * Appends the runtime timezone abbreviation so users know which timezone
 * the displayed time refers to.
 */
export function formatDateTime(dateStr: string): string {
  try {
    const date = new Date(dateStr)
    const formatted = format(date, "MMMM d, yyyy 'at' h:mm a")
    const tzAbbr = date.toLocaleTimeString('en-US', { timeZoneName: 'short' }).split(' ').pop() || ''
    return tzAbbr ? `${formatted} ${tzAbbr}` : formatted
  } catch {
    return dateStr
  }
}

/**
 * Human-readable relative time (e.g. "3 days ago")
 */
export function timeAgo(dateStr: string): string {
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true })
  } catch {
    return dateStr
  }
}

/**
 * Check if an event date is in the past.
 */
export function isEventPast(eventDate: string): boolean {
  try {
    return isPast(new Date(eventDate))
  } catch {
    return false
  }
}

/**
 * Get countdown days until an event.
 * Returns null if event is past.
 */
export function getCountdownDays(dateStr: string): number | null {
  const eventDate = new Date(dateStr)
  const now = new Date()
  if (isPast(eventDate)) return null
  const diff = eventDate.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

// ─── Blog Utilities ────────────────────────────────────────────────────────

/**
 * Estimate reading time for a blog post.
 * Average reading speed: 200 words per minute.
 */
export function calculateReadTime(content: string): number {
  const wordCount = content
    .replace(/<[^>]*>/g, '') // Strip HTML tags
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(wordCount / 200))
}

/**
 * Strip HTML tags and truncate text for excerpts.
 */
export function generateExcerpt(content: string, maxLength = 160): string {
  const stripped = content.replace(/<[^>]*>/g, '').trim()
  if (stripped.length <= maxLength) return stripped
  return stripped.slice(0, maxLength).replace(/\s+\S*$/, '') + '...'
}

// ─── Profile Utilities ─────────────────────────────────────────────────────

/**
 * Calculate profile completeness percentage (0-100).
 * Mirrors dashboard profile strength indicator in PHP project.
 */
export function calculateProfileStrength(profile: {
  photo_url?: string | null
  bio?: string | null
  profession?: string | null
  country?: string | null
  skills?: string | null
  social_links?: Record<string, string | undefined> | null
}): number {
  let score = 0
  if (profile.photo_url)   score += 20
  if (profile.bio)         score += 20
  if (profile.profession)  score += 20
  if (profile.country)     score += 20
  if (profile.skills)      score += 10
  if (profile.social_links && Object.values(profile.social_links).some(v => v)) score += 10
  return Math.min(100, score)
}

// ─── File Utilities ────────────────────────────────────────────────────────

/**
 * Format file size in human-readable form.
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Generate a unique filename with timestamp prefix.
 * Mirrors upload.php filename generation.
 */
export function generateFilename(originalName: string): string {
  const ext = originalName.split('.').pop()?.toLowerCase() || ''
  const timestamp = Date.now()
  const random = Math.random().toString(36).slice(2, 8)
  return `${timestamp}_${random}.${ext}`
}

// ─── Validation ────────────────────────────────────────────────────────────

/**
 * Validate that a URL uses http: or https: protocol.
 * Rejects javascript:, data:, and other dangerous schemes.
 * Used for social links, registration URLs, and any user-provided external URLs.
 */
export function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return ['http:', 'https:'].includes(parsed.protocol)
  } catch {
    return false
  }
}

/**
 * Validate password strength.
 * Requirements: at least 8 characters, one uppercase, one lowercase, one number.
 * Returns an error message string if invalid, or null if valid.
 */
export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters.'
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter.'
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter.'
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number.'
  }
  return null
}

/**
 * Validate email format.
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

/**
 * Validate that a URL points to this project's Supabase Storage.
 * Prevents SSRF and open-redirect attacks when API routes accept file/image URLs.
 * Returns false if NEXT_PUBLIC_SUPABASE_URL env var is not set (safe default).
 */
export function isSupabaseStorageUrl(url: string): boolean {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!supabaseUrl) return false
  return url.startsWith(supabaseUrl + '/storage/v1/object/')
}

/**
 * Validate that a URL path ends with an allowed image extension.
 * Blocks SVG (XSS risk via embedded JavaScript), HTML, executables, etc.
 * Used for server-side validation of image URLs in public storage buckets.
 */
export function hasAllowedImageExtension(url: string): boolean {
  try {
    const pathname = new URL(url).pathname.toLowerCase()
    return /\.(jpg|jpeg|png|webp)$/.test(pathname)
  } catch {
    return false
  }
}

/**
 * Count words in HTML content (for proposal/blog word limits).
 */
export function countWords(html: string): number {
  return html
    .replace(/<[^>]*>/g, '')
    .split(/\s+/)
    .filter(Boolean).length
}

// ─── Class Names Utility ───────────────────────────────────────────────────

/**
 * Simple class name joiner (like clsx but tiny).
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

// ─── Status Helpers ────────────────────────────────────────────────────────

export function getStatusBadgeClass(status: string): string {
  const map: Record<string, string> = {
    pending: 'badge-pending',
    approved: 'badge-approved',
    rejected: 'badge-rejected',
    active: 'badge-active',
    suspended: 'badge-suspended',
    Submitted: 'badge-submitted',
    'Under review': 'badge-review',
    Rejected: 'badge-rejected',
    'Check Your Mail': 'badge-approved',
  }
  return map[status] ?? 'badge-pending'
}
