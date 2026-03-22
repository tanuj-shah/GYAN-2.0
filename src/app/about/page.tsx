/**
 * About Page — GYAN 2.0
 * Replaces: public/about.php
 * Server Component: fully static, no DB queries.
 */

import PageHero from '@/components/ui/PageHero'
import Image from 'next/image'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About — GYAN | Global Youth Alliance for Nepal',
  description:
    'Learn about GYAN — our mission to unite, inspire, and empower the global Nepali youth community to drive national development.',
}

const PRINCIPLES = [
  {
    title: 'Unity',
    description:
      'We believe the collective strength of Nepali youth across the globe is our greatest asset. By uniting under one vision, we amplify our impact and voice.',
    color: 'text-primary',
    border: 'border-red-100',
    bg: 'bg-red-50',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
      />
    ),
  },
  {
    title: 'Inclusive Participation',
    description:
      'GYAN welcomes every Nepali, regardless of background, profession, or location. Our strength comes from the diversity of our members and their unique perspectives.',
    color: 'text-secondary',
    border: 'border-blue-100',
    bg: 'bg-blue-50',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.115 5.19l.319 1.913A6 6 0 008.11 10.36L9.75 12l-.387.775c-.217.433-.132.956.21 1.298l1.348 1.348c.21.21.329.497.329.795v1.089c0 .426.24.815.622 1.006l.153.076c.433.217.956.132 1.298-.21l.723-.723a8.7 8.7 0 002.288-4.042 1.087 1.087 0 00-.358-1.099l-1.33-1.108c-.251-.21-.582-.299-.905-.245l-1.17.195a1.125 1.125 0 01-.98-.314l-.295-.295a1.125 1.125 0 010-1.591l.13-.132a1.125 1.125 0 011.3-.21l.603.302a.809.809 0 001.086-1.086L14.25 7.5l1.256-.837a4.5 4.5 0 001.528-1.732l.146-.292M6.115 5.19A9 9 0 1017.18 4.64M6.115 5.19A8.965 8.965 0 0112 3c1.929 0 3.716.607 5.18 1.64"
      />
    ),
  },
  {
    title: 'Service to Nepal',
    description:
      'At our core, we are driven by love for Nepal. Every initiative, event, and program is designed with one goal: tangible, lasting, positive change for our homeland.',
    color: 'text-green-600',
    border: 'border-green-100',
    bg: 'bg-green-50',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
      />
    ),
  },
]

const TEAM = [
  {
    name: 'Aarav Sharma',
    role: 'Chairman',
    bio: 'A visionary leader with 15 years of international development experience, driving GYAN\'s global strategy.',
    image: '/img/aarav.PNG',
  },
  {
    name: 'Priya Karki',
    role: 'Director',
    bio: 'Award-winning social entrepreneur and advocate for Nepali youth empowerment across three continents.',
    image: '/img/priya.PNG',
  },
  {
    name: 'Bibek Thapa',
    role: 'Coordinator',
    bio: 'Community builder and tech innovator, connecting thousands of Nepali professionals worldwide.',
    image: '/img/bibek.PNG',
  },
]

const PARTNERS = [
  'Nepal Rastra Bank', 'Ministry of Youth & Sports', 'UN Nepal', 'World Bank Nepal', 'NRN Association',
]

export default function AboutPage() {
  return (
    <div className="min-h-screen">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <PageHero
        badge="Our Story"
        title="About GYAN"
        subtitle="We are the bridge between Nepal's global diaspora and the homeland, channeling talent, resources, and passion into meaningful national development."
      />

      {/* ── Brand Story ──────────────────────────────────────── */}
      <section className="py-16 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl md:rounded-[3rem] shadow-premium border border-gray-100 overflow-hidden">
            <div className="grid lg:grid-cols-2">
              {/* Text */}
              <div className="p-8 md:p-20 flex flex-col justify-center">
                <span className="text-primary font-black uppercase tracking-widest text-xs mb-4 block">
                  Born from a Vision
                </span>
                <h2 className="text-4xl md:text-5xl font-black text-gray-900 uppercase tracking-tighter mb-8">
                  Who We Are
                </h2>
                <div className="space-y-5 text-gray-600 leading-relaxed text-lg">
                  <p>
                    GYAN — the Global Youth Alliance for Nepal — was founded on a simple but powerful belief: the millions of Nepali youth scattered across the globe hold the key to transforming Nepal&apos;s future.
                  </p>
                  <p>
                    We are more than an organization. We are a movement — a living network of dreamers, doers, and disruptors who refuse to let distance diminish their love for Nepal.
                  </p>
                  <p>
                    Through community-driven events, mentorship programs, and collaborative projects, GYAN channels global talent, expertise, and resources directly into Nepal&apos;s development ecosystem.
                  </p>
                </div>
                <ul className="mt-8 space-y-3">
                  {[
                    'Connecting 200+ active members in 20+ countries',
                    'Facilitating knowledge transfer and skill-building',
                    'Supporting grassroots development projects in Nepal',
                    'Amplifying the voice of young Nepalis on global stages',
                  ].map(item => (
                    <li key={item} className="flex items-start gap-3 text-gray-700 text-sm font-medium">
                      <span className="mt-0.5 w-5 h-5 flex-shrink-0 bg-primary rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              {/* Image */}
              <div className="relative min-h-[400px] lg:min-h-full">
                <Image
                  src="/img/gyancommunity.webp"
                  alt="GYAN Community"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  quality={90}
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
                {/* Stat badge */}
                <div className="absolute bottom-6 left-6 bg-white rounded-2xl p-6 shadow-xl border border-gray-100">
                  <div className="text-4xl font-black text-primary">200+</div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Global Members</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Three Principles ─────────────────────────────────── */}
      <section className="py-16 md:py-32 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <span className="text-secondary font-black uppercase tracking-widest text-xs mb-4 block">What Drives Us</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 uppercase tracking-tighter">Our Principles</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {PRINCIPLES.map(({ title, description, color, border, bg, icon }) => (
              <div key={title} className="bg-white p-6 md:p-10 rounded-2xl md:rounded-[2.5rem] shadow-sm border-[3px] border-maroon hover:shadow-xl transition-all duration-500 group">
                <div className={`w-16 h-16 ${bg} border ${border} ${color} rounded-2xl flex items-center justify-center mb-8 transition-all duration-500`}>
                  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    {icon}
                  </svg>
                </div>
                <h3 className="text-2xl font-black text-gray-900 mb-4 uppercase tracking-tight">{title}</h3>
                <p className="text-gray-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Leadership Team ──────────────────────────────────── */}
      <section className="py-16 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <span className="text-gold font-black uppercase tracking-widest text-xs mb-4 block">The People Behind GYAN</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 uppercase tracking-tighter">Leadership Team</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {TEAM.map(({ name, role, bio, image }) => (
              <div key={name} className="group text-center">
                <div className="relative w-48 h-48 mx-auto mb-6 rounded-[2rem] overflow-hidden shadow-lg border-4 border-white ring-2 ring-maroon">
                  <Image
                    src={image}
                    alt={name}
                    fill
                    className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-110"
                  />
                </div>
                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">{name}</h3>
                <span className="text-xs font-black text-primary uppercase tracking-widest block mt-1 mb-3">{role}</span>
                <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">{bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Partners ─────────────────────────────────────────── */}
      <section className="py-16 md:py-24 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gray-100/50 backdrop-blur-md rounded-2xl md:rounded-[3rem] p-6 md:p-24 border border-gray-100 text-center">
            <h2 className="text-xl md:text-2xl font-black text-gray-900 uppercase tracking-widest mb-8 md:mb-12">
              Our Partners
            </h2>
            <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-12 md:gap-20">
              {PARTNERS.map(partner => (
                <span key={partner} className="text-lg sm:text-2xl md:text-3xl font-black text-gray-900 tracking-tighter uppercase whitespace-nowrap grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-700">
                  {partner}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}
