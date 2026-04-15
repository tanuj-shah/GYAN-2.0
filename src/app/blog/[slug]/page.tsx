/**
 * Blog View Page — GYAN 2.0
 * Replaces: public/blog-view.php?slug=X
 * Server Component + ReadingProgress client component.
 * Blog content rendered with dangerouslySetInnerHTML (sanitized HTML from Tiptap).
 */

import { createClient } from '@/lib/supabase/server'
import { sanitizeHtml } from '@/lib/sanitize'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { Blog } from '@/types'

interface Props {
  params: Promise<{ slug: string }>
}

function calculateReadTime(content: string): number {
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://gyan.org.np'
  const supabase = await createClient()
  const { data: blog } = await supabase
    .from('blogs')
    .select('title, excerpt, featured_image, created_at, updated_at, user_id')
    .eq('slug', slug)
    .eq('status', 'approved')
    .single()

  if (!blog) return { title: 'Article Not Found — GYAN' }

  const { data: author } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('user_id', blog.user_id)
    .single()

  const pageUrl = `${siteUrl}/blog/${slug}`
  const authorName = author?.full_name ?? 'GYAN Member'

  return {
    title: `${blog.title} — GYAN Blog`,
    description: blog.excerpt ?? undefined,
    authors: [{ name: authorName }],
    alternates: { canonical: pageUrl },
    openGraph: {
      title: blog.title,
      description: blog.excerpt ?? undefined,
      type: 'article',
      url: pageUrl,
      siteName: 'GYAN',
      publishedTime: blog.created_at,
      modifiedTime: blog.updated_at,
      authors: [authorName],
      images: blog.featured_image
        ? [{ url: blog.featured_image, width: 1200, height: 630, alt: blog.title }]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: blog.title,
      description: blog.excerpt ?? undefined,
      images: blog.featured_image ? [blog.featured_image] : undefined,
    },
  }
}

export default async function BlogViewPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  // Fetch blog without FK join (blogs.user_id references auth.users, not profiles)
  const { data: blogRaw } = await supabase
    .from('blogs')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'approved')
    .single()

  if (!blogRaw) notFound()

  const blog = blogRaw as Blog

  // Fetch author profile separately
  const { data: authorProfile } = await supabase
    .from('profiles')
    .select('full_name, photo_url, bio, profession')
    .eq('user_id', blog.user_id)
    .single()

  const readTime = calculateReadTime(blog.content)
  const authorName = authorProfile?.full_name ?? 'GYAN Member'
  const authorProfession = authorProfile?.profession ?? null
  const authorBio = authorProfile?.bio ?? null
  const authorPhoto = authorProfile?.photo_url ?? null

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://gyan.org.np'
  const pageUrl = `${siteUrl}/blog/${blog.slug}`

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: blog.title,
    description: blog.excerpt ?? undefined,
    image: blog.featured_image ?? undefined,
    datePublished: blog.created_at,
    dateModified: blog.updated_at,
    author: {
      '@type': 'Person',
      name: authorName,
    },
    publisher: {
      '@type': 'Organization',
      name: 'GYAN — Global Youth Alliance for Nepal',
      logo: { '@type': 'ImageObject', url: `${siteUrl}/img/GYAN_Logo.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` },
      { '@type': 'ListItem', position: 3, name: blog.title, item: pageUrl },
    ],
  }

  return (
      <article className="min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />

        {/* ── Breadcrumb ─────────────────────────────────────── */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6">
          <nav className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <Link href="/blog" className="hover:text-primary transition-colors">Blog</Link>
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-gray-600 truncate max-w-xs">{blog.title}</span>
          </nav>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">

          {/* ── Article Header ──────────────────────────────── */}
          <header className="mb-10">
            {/* Category badge */}
            <div className="mb-4">
              <span className="bg-primary/10 text-primary text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full">
                Community Insights
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tighter leading-tight mb-6">
              {blog.title}
            </h1>

            {/* Author + meta */}
            <div className="flex items-center gap-4 pb-8 border-b border-gray-100">
              {authorPhoto ? (
                <Image
                  src={authorPhoto}
                  alt={authorName}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-primary"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center ring-2 ring-primary/30">
                  <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              )}
              <div className="flex-1">
                <p className="font-bold text-gray-900">{authorName}</p>
                {authorProfession && (
                  <p className="text-xs text-gray-400">{authorProfession}</p>
                )}
              </div>
              <div className="text-right text-xs text-gray-400 font-bold uppercase tracking-widest">
                <p>{formatDate(blog.created_at)}</p>
                <p className="mt-0.5">{readTime} min read</p>
              </div>
            </div>
          </header>

          {/* ── Featured Image ──────────────────────────────── */}
          {blog.featured_image && (
            <div className="relative aspect-[21/9] rounded-2xl overflow-hidden mb-10 shadow-lg">
              <Image
                src={blog.featured_image}
                alt={blog.title}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 896px"
                priority
              />
            </div>
          )}

          {/* ── Article Content ─────────────────────────────── */}
          <div
            className="prose prose-lg prose-gray max-w-none
              prose-headings:font-black prose-headings:tracking-tight prose-headings:text-gray-900
              prose-a:text-primary prose-a:no-underline hover:prose-a:underline
              prose-strong:text-gray-900 prose-blockquote:border-primary prose-blockquote:text-gray-600
              prose-img:rounded-2xl prose-code:text-primary prose-code:bg-red-50 prose-code:px-1 prose-code:rounded"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(blog.content) }}
          />

          {/* ── Author Bio Box ──────────────────────────────── */}
          <div className="mt-16 p-8 bg-neutral-50 rounded-2xl border border-gray-100">
            <div className="flex items-start gap-5">
              {authorPhoto ? (
                <Image
                  src={authorPhoto}
                  alt={authorName}
                  width={64}
                  height={64}
                  className="w-16 h-16 rounded-full object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Written by</p>
                <h3 className="font-black text-gray-900 text-lg">{authorName}</h3>
                {authorProfession && <p className="text-sm text-primary font-bold mb-2">{authorProfession}</p>}
                {authorBio && <p className="text-sm text-gray-600 leading-relaxed">{authorBio}</p>}
                <Link
                  href="/directory"
                  className="inline-flex items-center gap-1 mt-3 text-xs font-black text-secondary hover:text-blue-800 uppercase tracking-widest transition-colors"
                >
                  View Profile →
                </Link>
              </div>
            </div>
          </div>

          {/* ── Share Buttons ───────────────────────────────── */}
          <div className="mt-10 pt-8 border-t border-gray-100">
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Share This Article</p>
            <div className="flex gap-3">
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(blog.title)}&url=${encodeURIComponent(`${process.env.NEXT_PUBLIC_APP_URL || ''}/blog/${blog.slug}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-3 bg-gray-900 hover:bg-gray-700 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                Share on X
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${process.env.NEXT_PUBLIC_APP_URL || ''}/blog/${blog.slug}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-3 bg-[#0077B5] hover:bg-[#005e90] text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                Share on LinkedIn
              </a>
            </div>
          </div>

          {/* ── Back to Blog ────────────────────────────────── */}
          <div className="mt-10">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs hover:text-red-700 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Blog
            </Link>
          </div>

        </div>
      </article>
  )
}
