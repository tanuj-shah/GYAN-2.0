/**
 * Homepage — GYAN 2.0
 * Replaces: public/index.php
 * Server Component: fetches latest events + blogs from Supabase.
 * HeroSwiper is a Client Component (Swiper requires browser).
 */

import { createClient } from '@/lib/supabase/server'
import HeroSwiper from '@/components/home/HeroSwiper'
import EventCard from '@/components/events/EventCard'
import BlogCard from '@/components/blog/BlogCard'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import type { Event, Blog } from '@/types'

export const metadata: Metadata = {
  title: 'GYAN — Global Youth Alliance for Nepal',
  description:
    'Connecting, Inspiring, & Channeling the global community of Nepali youth directly into the mainstream development of Nepal.',
}

type AuthorProfile = { full_name: string | null; photo_url: string | null }
type BlogWithAuthor = Blog & { authorProfile?: AuthorProfile }

const STATS = [
  { value: '200+', label: 'Active Members' },
  { value: '20+', label: 'Countries Represented' },
  { value: '20+', label: 'Communities & Forums' },
  { value: '24/7', label: 'Global Connectivity' },
  { value: '50+', label: 'Events' },
]

const PILLARS = [
  {
    title: 'Connect',
    description:
      'Bridging the gap between global Nepali youth to foster collaboration, share resources, and build a powerful, united network.',
    iconColor: 'text-[#DC143C]',
    borderColor: 'border-red-100',
    hoverBg: 'group-hover:bg-[#DC143C] group-hover:text-white',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
      />
    ),
  },
  {
    title: 'Inspire',
    description:
      'Empowering the next generation through visionary mentorship and professional guidance from established global leaders.',
    iconColor: 'text-[#003893]',
    borderColor: 'border-blue-100',
    hoverBg: 'group-hover:bg-[#003893] group-hover:text-white',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
    ),
  },
  {
    title: 'Impact',
    description:
      'Driving tangible national development through innovative projects, community partnership, and collective youth action.',
    iconColor: 'text-green-600',
    borderColor: 'border-green-100',
    hoverBg: 'group-hover:bg-green-600 group-hover:text-white',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307L20.25 7.5M20.25 7.5H15.75M20.25 7.5v4.5" />
    ),
  },
]

const TESTIMONIALS = [
  {
    quote:
      "Joining GYAN opened doors I didn't know existed. The mentorship program connected me with industry leaders who helped shape my career.",
    name: 'Priya Adhikari',
    title: 'Entrepreneur',
    image: '/img/person_1.png',
    bubbleBg: 'bg-[#DC143C]',
  },
  {
    quote: 'The network here is unparalleled. I found my co-founder through a GYAN community event in Kathmandu.',
    name: 'Aarav Sharma',
    title: 'Tech Lead',
    image: '/img/person_2.png',
    bubbleBg: 'bg-[#003893]',
  },
  {
    quote:
      "GYAN allows us to give back to our homeland in a structured, impactful way. It's more than just a community; it's a movement.",
    name: 'Bibek Thapa',
    title: 'Social Worker',
    image: '/img/person_3.png',
    bubbleBg: 'bg-[#D4AF37]',
  },
  {
    quote: 'As a student abroad, GYAN gave me a sense of belonging and purpose. The educational resources are top-notch.',
    name: 'Aman Karki',
    title: 'Researcher',
    image: '/img/person_4.png',
    bubbleBg: 'bg-gray-900',
  },
]

export default async function HomePage() {
  const supabase = await createClient()

  const { data: eventsRaw } = await supabase
    .from('events')
    .select('id, title, slug, description, event_date, image_url, location, registration_enabled, registration_url, registration_deadline, event_status, posted_date, created_at')
    .gte('event_date', new Date().toISOString())
    .order('event_date', { ascending: true })
    .limit(3)

  const { data: blogsRaw } = await supabase
    .from('blogs')
    .select('id, title, slug, excerpt, content, featured_image, created_at, updated_at, status, user_id')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(3)

  const events = (eventsRaw ?? []) as Event[]
  const blogRows = (blogsRaw ?? []) as Blog[]

  // Fetch author profiles separately (no FK from blogs→profiles)
  const blogUserIds = [...new Set(blogRows.map(b => b.user_id).filter(Boolean))] as string[]
  let profileMap = new Map<string, AuthorProfile>()
  if (blogUserIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, full_name, photo_url')
      .in('user_id', blogUserIds)
    for (const p of profiles ?? []) {
      profileMap.set(p.user_id, { full_name: p.full_name, photo_url: p.photo_url })
    }
  }

  const blogsForCards = blogRows.map(b => ({
    ...b,
    author_name: profileMap.get(b.user_id!)?.full_name ?? 'GYAN Member',
    author_photo: profileMap.get(b.user_id!)?.photo_url ?? null,
  }))

  return (
    <div className="min-h-screen">

      {/* ── Hero ───────────────────────────────────────────── */}
      <HeroSwiper />

      {/* ── Impact Stats ───────────────────────────────────── */}
      <section className="relative py-16 md:py-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image src="/img/insight.png" alt="" fill className="object-cover opacity-[0.15] pointer-events-none" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 uppercase tracking-tighter">Our Impact</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-12">
            {STATS.map(({ value, label }) => (
              <div key={label} className="text-center group">
                <div className="text-5xl md:text-7xl font-black text-gray-900 mb-2 group-hover:text-[#DC143C] transition-colors tabular-nums">
                  {value}
                </div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── GYAN Philosophy ────────────────────────────────── */}
      <section className="py-16 md:py-32 overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <span className="text-[#DC143C] font-black uppercase tracking-widest text-xs mb-4 block">How we work</span>
            <div className="flex justify-center my-6">
              <Image src="/img/Tree.webp" alt="GYAN Tree" width={112} height={112} className="h-20 md:h-28 w-auto object-contain" />
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 uppercase tracking-tighter">GYAN Philosophy</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-10 relative z-10">
            {PILLARS.map(({ title, description, iconColor, borderColor, hoverBg, icon }) => (
              <div key={title} className="bg-white p-12 rounded-[2.5rem] shadow-sm border-[3px] border-[#8B0000] hover:shadow-2xl transition-all duration-500 group">
                <div className={`w-16 h-16 bg-white border ${borderColor} ${iconColor} rounded-2xl flex items-center justify-center mb-8 ${hoverBg} transition-all duration-500`}>
                  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    {icon}
                  </svg>
                </div>
                <h3 className="text-2xl font-black text-gray-900 mb-6 uppercase tracking-tight">{title}</h3>
                <p className="text-gray-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Latest Events ──────────────────────────────────── */}
      <section className="py-12 md:py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-[#003893] font-black uppercase tracking-widest text-xs mb-4 block">Connect &amp; Engage</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 uppercase tracking-tighter">Latest Events</h2>
            <p className="text-gray-500 mt-4 max-w-2xl mx-auto text-lg">Join us at our upcoming gatherings and make an impact.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {events.length > 0 ? (
              events.map(event => <EventCard key={event.id} event={event} />)
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-400 text-lg">No upcoming events at the moment.</p>
              </div>
            )}
          </div>
          {events.length > 0 && (
            <div className="mt-12 text-center">
              <Link href="/events" className="inline-flex items-center gap-2 text-[#003893] font-black uppercase tracking-widest text-xs hover:text-[#DC143C] transition-colors">
                View All Events
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Latest Insights (Blogs) ─────────────────────────── */}
      <section className="py-12 md:py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16 text-center">
            <span className="text-[#DC143C] font-black uppercase tracking-widest text-xs mb-4 block">Knowledge Hub</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 uppercase tracking-tighter">Latest Insights</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {blogsForCards.length > 0 ? (
              blogsForCards.map(blog => <BlogCard key={blog.id} blog={blog} />)
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-400 text-lg">Our thought leaders are writing updates.</p>
              </div>
            )}
          </div>
          <div className="mt-10 text-center md:hidden">
            <Link href="/blog" className="inline-flex items-center text-[#DC143C] font-bold uppercase tracking-widest text-xs gap-2">
              Read All Stories
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Testimonials ───────────────────────────────────── */}
      <section className="py-12 md:py-24 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <span className="text-[#D4AF37] font-black uppercase tracking-widest text-xs mb-4 block">Community Voices</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 uppercase tracking-tighter">Impact Stories</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {TESTIMONIALS.map(({ quote, name, title, image, bubbleBg }) => (
              <div key={name} className="bg-white rounded-2xl p-8 border-[3px] border-[#8B0000] relative group hover:shadow-xl transition-all">
                <div className={`absolute -top-6 left-8 w-12 h-12 ${bubbleBg} text-white rounded-full flex items-center justify-center text-3xl shadow-lg leading-none font-serif`}>
                  &ldquo;
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-6 mt-4 italic">{quote}</p>
                <div className="flex items-center gap-4 border-t border-gray-200 pt-6">
                  <Image src={image} alt={name} width={40} height={40} className="w-10 h-10 rounded-full object-cover ring-2 ring-white shadow-md" />
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm leading-none">{name}</h4>
                    <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider">{title}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Ready to Ascend CTA ────────────────────────────── */}
      <section className="relative py-40 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image src="/img/hero_2.webp" alt="Ready to Ascend" fill className="object-cover" />
          <div className="absolute inset-0 bg-black/70" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-black" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-8xl font-black text-white mb-6 md:mb-10 tracking-tighter uppercase">
            Ready to Ascend?
          </h2>
          <p className="text-lg md:text-xl text-gray-300 mb-8 md:mb-14 font-medium max-w-2xl mx-auto leading-relaxed">
            Join our Global Alliance of Nepalis and be part of the most influential youth network shaping the future of our nation.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <Link href="/auth/register" className="bg-[#DC143C] hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs px-12 py-6 rounded-2xl shadow-[0_0_30px_rgba(220,20,60,0.4)] transition-all transform active:scale-95">
              Become a Member
            </Link>
            <Link href="/contact" className="bg-white text-gray-900 hover:bg-gray-100 font-black uppercase tracking-widest text-xs px-12 py-6 rounded-2xl shadow-xl transition-all">
              Partner With Us
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}
