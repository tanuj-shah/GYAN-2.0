/**
 * Programs Page — GYAN 2.0
 * Replaces: public/programs.php
 * Server Component: fully static, no DB queries.
 */

import PageHero from '@/components/ui/PageHero'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Programs — GYAN | Global Youth Alliance for Nepal',
  description:
    'Explore GYAN\'s flagship programs — Global Youth Leadership, Tech for Nepal, and Community Connect — designed to empower the next generation of Nepali changemakers.',
}

const PROGRAMS = [
  {
    title: 'Global Youth Leadership Program',
    badge: 'Flagship',
    badgeColor: 'bg-[#DC143C]',
    description:
      'A transformative 6-month mentorship initiative pairing emerging Nepali leaders with established global professionals. Participants gain access to workshops, one-on-one mentorship, and an international network that opens doors to career-defining opportunities.',
    features: [
      'One-on-one mentorship with industry leaders',
      '6-month structured curriculum',
      'International networking events',
      'Certificate of completion',
    ],
    image: '/img/hero_1.png',
    accentColor: 'text-[#DC143C]',
    borderColor: 'border-[#8B0000]',
  },
  {
    title: 'Tech for Nepal',
    badge: 'Innovation',
    badgeColor: 'bg-[#003893]',
    description:
      'Harnessing the power of technology to solve Nepal\'s most pressing challenges. This program funds and accelerates tech startups and social ventures founded by Nepali youth, connecting them with investors, mentors, and government partners.',
    features: [
      'Startup incubation & seed funding access',
      'Technical mentorship from Silicon Valley',
      'Government & NGO partnership facilitation',
      'Annual Demo Day for investors',
    ],
    image: '/img/hero_2.webp',
    accentColor: 'text-[#003893]',
    borderColor: 'border-[#8B0000]',
  },
  {
    title: 'Community Connect',
    badge: 'Community',
    badgeColor: 'bg-[#D4AF37]',
    description:
      'Building vibrant local GYAN chapters in cities with large Nepali diaspora populations. Community Connect organizes monthly meetups, cultural events, and professional networking nights to keep the community engaged, informed, and inspired.',
    features: [
      'Local chapter events in 20+ cities',
      'Monthly professional networking nights',
      'Cultural exchange programs',
      'Community service initiatives',
    ],
    image: '/img/insight.png',
    accentColor: 'text-[#D4AF37]',
    borderColor: 'border-[#8B0000]',
  },
]

export default function ProgramsPage() {
  return (
    <div className="min-h-screen">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <PageHero
        badge="Our Initiatives"
        title="Programs"
        subtitle="Purpose-driven programs that connect, inspire, and empower Nepali youth to make a tangible impact on the world and the homeland they love."
      />

      {/* ── Programs ─────────────────────────────────────────── */}
      <section className="py-16 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
          {PROGRAMS.map(({ title, badge, badgeColor, description, features, image, accentColor, borderColor }, idx) => (
            <div
              key={title}
              className={`grid md:grid-cols-2 gap-12 items-center ${idx % 2 === 1 ? 'md:[&>*:first-child]:order-2' : ''}`}
            >
              {/* Image */}
              <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl aspect-[4/3] group">
                <Image
                  src={image}
                  alt={title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className={`absolute top-6 left-6 ${badgeColor} text-white text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full`}>
                  {badge}
                </div>
              </div>

              {/* Content */}
              <div>
                <h2 className={`text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-tighter mb-6 ${accentColor}`}>
                  {title}
                </h2>
                <p className="text-gray-600 leading-relaxed mb-8 text-lg">{description}</p>
                <ul className="space-y-3 mb-10">
                  {features.map(f => (
                    <li key={f} className="flex items-start gap-3 text-gray-700 text-sm font-medium">
                      <span className={`mt-0.5 w-5 h-5 flex-shrink-0 rounded-full flex items-center justify-center ${badgeColor}`}>
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/contact"
                  className={`inline-flex items-center gap-2 border-2 ${borderColor} text-gray-900 hover:bg-gray-900 hover:text-white font-black uppercase tracking-widest text-xs px-8 py-4 rounded-2xl transition-all duration-300`}
                >
                  Learn More &amp; Apply
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="py-20 bg-gray-900">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tighter mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-gray-300 mb-10 text-lg max-w-2xl mx-auto">
            Join one of our programs and be part of a generation that is rewriting the story of Nepal.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/auth/register"
              className="bg-[#DC143C] hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs px-10 py-5 rounded-2xl shadow-[0_0_30px_rgba(220,20,60,0.4)] transition-all"
            >
              Join GYAN
            </Link>
            <Link
              href="/contact"
              className="bg-white/10 hover:bg-white/20 text-white font-black uppercase tracking-widest text-xs px-10 py-5 rounded-2xl border border-white/20 transition-all"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}
