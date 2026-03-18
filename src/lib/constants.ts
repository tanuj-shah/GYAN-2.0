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
