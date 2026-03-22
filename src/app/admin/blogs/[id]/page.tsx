/**
 * Admin Blog Preview Page
 * Replaces: public/admin/blog-view.php
 * Server Component: fetches blog by ID with author profile, renders full preview.
 */

import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { notFound } from 'next/navigation'
import DOMPurify from 'isomorphic-dompurify'
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import BlogReviewActions from '@/components/admin/BlogReviewActions'
import type { Blog } from '@/types'

interface Props {
  params: Promise<{ id: string }>
}

export const metadata: Metadata = { title: 'Blog Preview — Admin' }

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })
}

const STATUS_STYLES: Record<string, string> = {
  pending:  'bg-yellow-50 text-yellow-700 border border-yellow-200',
  approved: 'bg-green-50 text-green-700 border border-green-200',
  rejected: 'bg-red-50 text-red-700 border border-red-200',
}

// Always fetch fresh data so approve/reject status is reflected immediately
export const dynamic = 'force-dynamic'

export default async function AdminBlogPreviewPage({ params }: Props) {
  const { id } = await params
  // Use service-role client: admin is already verified by admin layout
  const db = getSupabaseAdmin()

  const { data: blogRaw } = await db
    .from('blogs')
    .select('*')
    .eq('id', id)
    .single()

  if (!blogRaw) notFound()

  const blog = blogRaw as Blog

  // Fetch author profile separately
  const { data: authorProfile } = await db
    .from('profiles')
    .select('full_name, photo_url, profession')
    .eq('user_id', blog.user_id)
    .single()

  const authorName = authorProfile?.full_name ?? 'GYAN Member'
  const authorPhoto = authorProfile?.photo_url ?? null
  const authorProfession = authorProfile?.profession ?? null

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      {/* Back */}
      <div className="mb-6">
        <Link
          href="/admin/blogs"
          className="inline-flex items-center gap-2 text-xs font-black text-secondary hover:text-blue-800 uppercase tracking-widest transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Blog Review
        </Link>
      </div>

      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-black text-secondary uppercase tracking-widest mb-2">Admin Panel</p>
        <h1 className="text-3xl font-black text-gray-900">Blog Preview</h1>
        <p className="text-gray-500 mt-1 font-medium">Review the full post before approving or rejecting.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Status + actions bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <span className={`text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full ${STATUS_STYLES[blog.status] ?? 'bg-gray-100 text-gray-600'}`}>
              {blog.status}
            </span>
            <span className="text-xs text-gray-400 font-medium">Submitted {formatDate(blog.created_at)}</span>
          </div>
          <BlogReviewActions blogId={blog.id} currentStatus={blog.status} />
        </div>

        {/* Featured image */}
        {blog.featured_image && (
          <div className="relative aspect-[21/9] bg-gray-100">
            <Image
              src={blog.featured_image}
              alt={blog.title}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 896px"
            />
          </div>
        )}

        {/* Article header */}
        <div className="p-8 pb-0">
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tighter leading-tight mb-6">
            {blog.title}
          </h2>

          {/* Author */}
          <div className="flex items-center gap-3 pb-6 border-b border-gray-100">
            {authorPhoto ? (
              <Image
                src={authorPhoto}
                alt={authorName}
                width={40}
                height={40}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-primary"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center ring-2 ring-primary/20">
                <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            )}
            <div>
              <p className="text-sm font-bold text-gray-900">{authorName}</p>
              {authorProfession && <p className="text-xs text-gray-400">{authorProfession}</p>}
            </div>
          </div>
        </div>

        {/* Content */}
        <div
          className="p-8 prose prose-lg prose-gray max-w-none
            prose-headings:font-black prose-headings:tracking-tight prose-headings:text-gray-900
            prose-a:text-primary prose-a:no-underline hover:prose-a:underline
            prose-strong:text-gray-900 prose-blockquote:border-primary
            prose-img:rounded-2xl prose-code:text-primary prose-code:bg-red-50 prose-code:px-1 prose-code:rounded"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(blog.content) }}
        />
      </div>
    </div>
  )
}
