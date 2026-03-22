/**
 * BlogCard — Reusable blog post card.
 * Used on Homepage (latest 3 posts) and Blog listing page.
 */

import Link from 'next/link'
import Image from 'next/image'
import { formatDate, calculateReadTime, generateExcerpt } from '@/lib/utils'
import { FALLBACK_IMAGES } from '@/lib/constants'
import type { Blog } from '@/types'

interface BlogCardProps {
  blog: Blog & {
    author_name?: string
    author_photo?: string | null
  }
}

export default function BlogCard({ blog }: BlogCardProps) {
  const excerpt = blog.excerpt || generateExcerpt(blog.content, 100)
  const readTime = calculateReadTime(blog.content)
  const imgSrc = blog.featured_image || FALLBACK_IMAGES.blog

  return (
    <article className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200/60 overflow-hidden flex flex-col h-full transform hover:-translate-y-1">
      {/* Image */}
      <div className="relative h-48 overflow-hidden flex-shrink-0">
        <Image
          src={imgSrc}
          alt={blog.title}
          fill
          className="object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute inset-0 bg-slate-900/10 group-hover:bg-transparent transition-colors duration-500" />
        {/* Editorial badge */}
        <div className="absolute top-4 left-4 z-10">
          <span className="bg-white/90 backdrop-blur-sm text-slate-800 text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-sm">
            Editorial
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center text-[11px] text-slate-500 font-medium mb-4 gap-x-3 gap-y-2">
          <span className="text-blue-600 font-semibold tracking-wide">Thought Leadership</span>
          <span className="w-1 h-1 bg-slate-300 rounded-full" />
          <span>{formatDate(blog.created_at)}</span>
          <span className="w-1 h-1 bg-slate-300 rounded-full" />
          {blog.author_name && <span className="text-slate-700 font-medium">{blog.author_name}</span>}
          <span className="w-1 h-1 bg-slate-300 rounded-full" />
          <span>{readTime} min read</span>
        </div>

        <h3 className="text-xl font-semibold text-slate-900 mb-3 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
          <Link href={`/blog/${blog.slug}`}>{blog.title}</Link>
        </h3>

        <p className="text-slate-500 text-sm mb-6 line-clamp-2 leading-relaxed flex-1">
          {excerpt}
        </p>

        <div className="mt-auto">
          <Link
            href={`/blog/${blog.slug}`}
            className="inline-flex items-center text-blue-600 font-semibold text-sm group-hover:text-blue-700 transition-colors"
          >
            Read Article
            <svg
              className="w-4 h-4 ml-1.5 transform group-hover:translate-x-1 transition-transform"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  )
}
