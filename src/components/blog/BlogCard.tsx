/**
 * BlogCard — Reusable blog post card.
 * Used on Homepage (latest 3 posts) and Blog listing page.
 */

import Link from 'next/link'
import Image from 'next/image'
import { formatDate, calculateReadTime, generateExcerpt } from '@/lib/utils'
import type { Blog } from '@/types'

interface BlogCardProps {
  blog: Blog & {
    author_name?: string
    author_photo?: string | null
  }
}

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80'

export default function BlogCard({ blog }: BlogCardProps) {
  const excerpt = blog.excerpt || generateExcerpt(blog.content, 100)
  const readTime = calculateReadTime(blog.content)
  const imgSrc = blog.featured_image || FALLBACK_IMAGE

  return (
    <article className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border-[3px] border-[#8B0000] overflow-hidden flex flex-col h-full">
      {/* Image */}
      <div className="relative h-44 overflow-hidden">
        <Image
          src={imgSrc}
          alt={blog.title}
          fill
          className="object-cover transform group-hover:scale-110 transition-transform duration-700"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
        {/* Editorial badge */}
        <div className="absolute top-3 left-3 z-10">
          <span className="bg-[#D4AF37] text-gray-900 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full">Editorial</span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center text-xs text-gray-400 font-bold uppercase tracking-wider mb-4 gap-3">
          <span className="text-[#4169E1] font-black uppercase tracking-widest">Thought Leadership</span>
          <span className="w-1 h-1 bg-gray-300 rounded-full" />
          <span className="text-[#DC143C]">{formatDate(blog.created_at)}</span>
          <span className="w-1 h-1 bg-gray-300 rounded-full" />
          {blog.author_name && <span>{blog.author_name}</span>}
          <span className="w-1 h-1 bg-gray-300 rounded-full" />
          <span>{readTime} min read</span>
        </div>

        <h3 className="text-lg font-black text-gray-900 mb-3 leading-tight group-hover:text-[#DC143C] transition-colors line-clamp-2">
          <Link href={`/blog/${blog.slug}`}>{blog.title}</Link>
        </h3>

        <p className="text-gray-500 text-sm mb-4 line-clamp-2 leading-relaxed flex-1">
          {excerpt}
        </p>

        <Link
          href={`/blog/${blog.slug}`}
          className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-widest text-gray-900 border-b-2 border-gray-200 hover:border-[#DC143C] pb-1 transition-all"
        >
          Read Article
          <span className="inline-block group-hover:rotate-[360deg] transition-transform duration-500">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </span>
        </Link>
      </div>
    </article>
  )
}
