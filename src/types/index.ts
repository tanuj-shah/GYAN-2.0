/**
 * GYAN TypeScript Types
 * Maps to all Supabase database tables.
 * Source of truth: database/schema.sql + vision_2035_migration.sql
 */

// ─── Auth / Profiles ───────────────────────────────────────────────────────

export interface Profile {
  user_id: string          // UUID — references auth.users.id
  full_name: string
  bio: string | null
  profession: string | null
  country: string | null
  skills: string[] | null
  skills_text: string | null  // Trigger-maintained, used for search
  photo_url: string | null
  social_links: SocialLinks | null  // JSONB
  email: string
  is_public: boolean
  role: 'user' | 'admin'
  status: 'pending' | 'active' | 'suspended'
  created_at: string
  updated_at: string
}

export interface SocialLinks {
  linkedin?: string
  twitter?: string
  facebook?: string
  instagram?: string
  website?: string
  [key: string]: string | undefined
}

// ─── Events ────────────────────────────────────────────────────────────────

export interface Event {
  id: number
  title: string
  slug: string
  description: string
  event_date: string       // ISO datetime
  location: string | null
  image_url: string | null
  registration_enabled: boolean
  registration_url: string | null
  registration_deadline: string | null
  event_status: 'upcoming' | 'past'
  posted_date: string | null
  created_at: string
  updated_at: string
}

// ─── Gallery ───────────────────────────────────────────────────────────────

export interface GalleryImage {
  id: number
  event_id: number | null
  title: string | null
  image_url: string
  uploaded_at: string
  updated_at: string
}

// ─── Blogs ─────────────────────────────────────────────────────────────────

export interface Blog {
  id: number
  user_id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  featured_image: string | null
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
  // Joined from profiles:
  author_name?: string
  author_photo?: string | null
}

// ─── News ──────────────────────────────────────────────────────────────────

export interface News {
  id: number
  user_id: string | null
  title: string
  slug: string
  excerpt: string | null
  content: string
  featured_image: string | null
  status: 'draft' | 'published'
  published_at: string | null
  created_at: string
  updated_at: string
}

// ─── Contact Messages ──────────────────────────────────────────────────────

export interface ContactMessage {
  id: number
  name: string
  email: string
  subject: string
  message: string
  status: 'new' | 'read' | 'replied'
  created_at: string
  updated_at: string
  user_id: string | null  // UUID — references auth.users.id, null for anonymous visitors
}

// ─── Vision 2035 ───────────────────────────────────────────────────────────

export type ProposalCategory =
  | 'Policy Recommendations'
  | 'Local issue/grievance'
  | 'Technical solution'
  | 'Visionary Concept'
  | 'Other'

export type ProposalDelegation =
  | 'Ministry of Finance'
  | 'National Planning Commission'
  | 'Municipality'
  | 'Local Level'
  | 'Other'

export type ProposalStatus =
  | 'Submitted'
  | 'Under review'
  | 'Rejected'
  | 'responded'

export interface ProposalAttachment {
  name: string        // Original filename
  stored_name: string // Stored filename in Supabase Storage
  mime_type: string
  size: number        // Bytes
  url?: string        // Supabase Storage URL
}

export interface VisionProposal {
  id: number
  user_id: string
  title: string
  category: ProposalCategory
  other_category: string | null
  delegation: ProposalDelegation
  other_delegation: string | null
  priority: 'Low' | 'Medium' | 'High'
  proposal_text: string
  attachments: ProposalAttachment[] | null  // JSONB
  status: ProposalStatus
  submitted_at: string
  updated_at: string
  admin_notes?: string | null
  content?: string          // alias for proposal_text used in some contexts
  reviewed_by: string | null
  reviewed_at: string | null
  // Joined from profiles:
  author_name?: string
  author_email?: string
}

export interface VisionNotification {
  id: number
  user_id: string
  proposal_id: number
  message: string
  is_read: boolean
  created_at: string
  // Joined:
  proposal_title?: string
}

// ─── Utility Types ─────────────────────────────────────────────────────────

export interface ApiResponse<T = void> {
  success: boolean
  message: string
  data?: T
}

export interface FlashMessage {
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
}

export interface AuthUser {
  id: string
  email: string
  role: 'user' | 'admin'
  status: 'pending' | 'active' | 'suspended'
  full_name: string
  photo_url: string | null
}
