/**
 * Shared constants — GYAN 2.0
 * Centralized configuration values used across multiple files.
 */

/**
 * Organization contact email — public-facing identity.
 * Displayed in: Navbar, Contact, Donate, Privacy, Terms pages, and email template footers.
 * Hardcoded intentionally — this is branding, not configuration.
 *
 * For admin notifications (contact form, newsletter), use getAdminEmails()
 * from '@/lib/supabase-admin' which queries all active admins from the database.
 */
export const ORG_EMAIL = 'gyan@ird.com.np'

/**
 * Centralized fallback image paths used when content has no featured image.
 * Prevents the same path string from being scattered across individual components.
 */
export const FALLBACK_IMAGES = {
  blog: '/img/insight.png',
  event: '/img/mountain.webp',
} as const

/**
 * Last-updated date shown on Privacy Policy and Terms of Service pages.
 * Update this constant whenever either legal document is revised.
 */
export const LEGAL_LAST_UPDATED = 'March 18, 2026'
