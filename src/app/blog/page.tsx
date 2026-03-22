/**
 * Blog Listing Page — GYAN 2.0
 * Replaces: public/blog.php
 * Server Component: fetches approved blogs with author profiles from Supabase.
 */

import { createClient } from '@/lib/supabase/server'
import PageHero from '@/components/ui/PageHero'
import BlogCard from '@/components/blog/BlogCard'
import NewsletterForm from '@/components/ui/NewsletterForm'
import Pagination from '@/components/ui/Pagination'
import Image from 'next/image'
import Link from 'next/link'
import { logRouteError } from '@/lib/logger'
import { FALLBACK_IMAGES } from '@/lib/constants'
import type { Metadata } from 'next'
import type { Blog } from '@/types'

export const metadata: Metadata = {
  title: 'Blog — GYAN | Global Youth Alliance for Nepal',
  description:
    'Insights, stories, and perspectives from GYAN\'s global community of Nepali youth — on development, entrepreneurship, leadership, and culture.',
}

type AuthorProfile = { full_name: string; photo_url: string | null; profession: string | null; bio: string | null }
type BlogWithAuthor = Blog & { authorProfile?: AuthorProfile | null }

const BLOGS_PER_PAGE = 10 // 1 featured + up to 9 cards on page 1; 10 cards on subsequent pages

interface Props {
  searchParams: Promise<{ page?: string }>
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })
}

function calculateReadTime(content: string): number {
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

export default async function BlogPage({ searchParams }: Props) {
  const supabase = await createClient()

  const { page: pageParam } = await searchParams
  const currentPage = Math.max(1, parseInt(pageParam ?? '1', 10) || 1)
  const from = (currentPage - 1) * BLOGS_PER_PAGE
  const to = from + BLOGS_PER_PAGE - 1

  // Fetch paginated blogs with total count in one query
  const { data: blogsRaw, count } = await supabase
    .from('blogs')
    .select('id, title, slug, excerpt, content, featured_image, created_at, updated_at, status, user_id', { count: 'exact' })
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .range(from, to)

  const allBlogs = (blogsRaw ?? []) as Blog[]
  const totalBlogs = count ?? 0
  const totalPages = Math.ceil(totalBlogs / BLOGS_PER_PAGE)

  // Fetch author profiles separately
  const userIds = [...new Set(allBlogs.map(b => b.user_id))]
  let profileMap: Record<string, AuthorProfile> = {}

  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, full_name, photo_url, profession, bio')
      .in('user_id', userIds)

    profileMap = (profiles ?? []).reduce((acc, p) => {
      acc[p.user_id] = { full_name: p.full_name, photo_url: p.photo_url ?? null, profession: p.profession ?? null, bio: p.bio ?? null }
      return acc
    }, {} as Record<string, AuthorProfile>)
  }

  const blogs: BlogWithAuthor[] = allBlogs.map(b => {
    const profile = profileMap[b.user_id] ?? null
    if (!profile && b.user_id) {
      logRouteError('blog/page author-lookup', new Error(`Missing profile for user_id: ${b.user_id}`))
    }
    return { ...b, authorProfile: profile }
  })

  // Page 1: first blog is featured, rest are cards. Page 2+: all are cards.
  const featured = currentPage === 1 ? blogs[0] : null
  const rest = currentPage === 1 ? blogs.slice(1) : blogs

  const blogsForCards = rest.map(b => ({
    ...b,
    author_name: b.authorProfile?.full_name ?? 'GYAN Member',
    author_photo: b.authorProfile?.photo_url ?? null,
  }))

  return (
    <div className="min-h-screen">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <PageHero
        badge="Knowledge Hub"
        title="Community Insights"
        subtitle="Perspectives, stories, and ideas from GYAN's global community of Nepali changemakers, thought leaders, and innovators."
      />

      <section className="py-16 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {totalBlogs === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400 text-lg mb-2">Our thought leaders are writing updates.</p>
              <p className="text-gray-400 text-sm">Check back soon for new articles!</p>
            </div>
          ) : (
            <>
              {/* ── Featured Blog Spotlight ─────────────────────── */}
              {featured && (
                <div className="mb-24">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="h-px flex-1 bg-gray-100" />
                    <span className="text-primary font-black uppercase tracking-widest text-xs">Featured Article</span>
                    <div className="h-px flex-1 bg-gray-100" />
                  </div>
                  <div className="grid md:grid-cols-2 gap-0 rounded-2xl md:rounded-[2.5rem] overflow-hidden border-[3px] border-maroon shadow-2xl">
                    {/* Image */}
                    <div className="relative min-h-[300px] md:min-h-[450px]">
                      <Image
                        src={featured.featured_image || FALLBACK_IMAGES.blog}
                        alt={featured.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
                    </div>

                    {/* Content */}
                    <div className="bg-white p-6 md:p-14 flex flex-col justify-center">
                      {/* Master Story badge */}
                      <span className="inline-block bg-gold text-gray-900 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-6 w-fit">Master Story</span>
                      {/* Author */}
                      <div className="flex items-center gap-3 mb-6">
                        {featured.authorProfile?.photo_url ? (
                          <Image
                            src={featured.authorProfile.photo_url}
                            alt={featured.authorProfile.full_name || ''}
                            width={40}
                            height={40}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-primary"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-bold text-gray-900">
                            {featured.authorProfile?.full_name ?? 'GYAN Member'}
                          </p>
                          {featured.authorProfile?.profession && (
                            <p className="text-xs text-gray-400">{featured.authorProfile.profession}</p>
                          )}
                        </div>
                      </div>

                      <h2 className="text-2xl md:text-3xl font-black text-gray-900 uppercase tracking-tighter mb-4">
                        {featured.title}
                      </h2>

                      {featured.excerpt && (
                        <p className="text-gray-500 leading-relaxed mb-6 line-clamp-4">
                          {featured.excerpt}
                        </p>
                      )}

                      {/* Meta */}
                      <div className="flex items-center gap-4 text-xs text-gray-400 font-bold uppercase tracking-widest mb-8">
                        <span>{formatDate(featured.created_at)}</span>
                        <span>·</span>
                        <span>{calculateReadTime(featured.content)} min read</span>
                      </div>

                      <Link
                        href={`/blog/${featured.slug}`}
                        className="inline-flex items-center gap-2 bg-primary hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs px-8 py-4 rounded-2xl transition-all w-fit"
                      >
                        Immerse in Story
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Latest Insights Grid ────────────────────────── */}
              {(blogsForCards.length > 0 || currentPage > 1) && (
                <div>
                  <div className="flex items-center justify-between mb-10">
                    <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">
                      {currentPage > 1 ? `Page ${currentPage}` : 'Latest Insights'}
                    </h2>
                    <span className="text-xs font-black text-gray-400 uppercase tracking-widest">
                      {totalBlogs} Article{totalBlogs !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {blogsForCards.map(blog => (
                      <BlogCard key={blog.id} blog={blog} />
                    ))}
                  </div>
                  <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/blog" />
                </div>
              )}

              {/* ── Newsletter Signup ───────────────────────────── */}
              <div className="mt-24 bg-gray-900 rounded-2xl md:rounded-[2.5rem] p-6 md:p-16 text-center">
                <span className="text-gold font-black uppercase tracking-widest text-xs mb-4 block">Stay Updated</span>
                <h3 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter mb-4">
                  Join the Alliance Insider
                </h3>
                <p className="text-gray-300 mb-8 max-w-xl mx-auto">
                  Subscribe to receive the latest articles, event updates, and community news from GYAN.
                </p>
                <NewsletterForm />
              </div>
            </>
          )}

        </div>
      </section>

    </div>
  )
}
