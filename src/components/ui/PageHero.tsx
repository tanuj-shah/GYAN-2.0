/**
 * PageHero — Reusable hero section for inner pages.
 * Replaces the repeated hero block in about.php, events.php, blog.php, contact.php, etc.
 * Uses mountain.webp backdrop + flag.webp decorations.
 */

import Image from 'next/image'

interface PageHeroProps {
  badge?: string
  title: string
  subtitle?: string
}

export default function PageHero({ badge, title, subtitle }: PageHeroProps) {
  return (
    <section className="relative pt-32 pb-20 overflow-hidden bg-white">
      {/* Mountain backdrop */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/img/mountain.webp"
          alt=""
          fill
          className="object-cover object-top opacity-20"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-transparent to-white/80" />
      </div>

      {/* Decorative flags — desktop only */}
      <div
        className="absolute inset-0 pointer-events-none hidden md:block select-none overflow-hidden"
        aria-hidden="true"
      >
        <Image
          src="/img/flag.webp"
          alt=""
          width={200}
          height={320}
          className="absolute left-0 top-1/2 -translate-y-1/2 w-24 lg:w-44 opacity-30 object-contain"
        />
        <Image
          src="/img/flag.webp"
          alt=""
          width={200}
          height={320}
          className="absolute right-0 top-1/2 -translate-y-1/2 w-24 lg:w-44 opacity-25 object-contain scale-x-[-1]"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        {badge && (
          <div className="inline-flex items-center justify-center space-x-2 mb-6">
            <div className="h-px w-8 bg-[#DC143C]" />
            <span className="text-xs font-black text-[#DC143C] uppercase tracking-[0.25em]">
              {badge}
            </span>
            <div className="h-px w-8 bg-[#DC143C]" />
          </div>
        )}
        <h1 className="text-4xl md:text-6xl font-black text-gray-900 uppercase tracking-tighter leading-none mb-6">
          {title}
        </h1>
        {subtitle && (
          <p className="text-gray-500 text-lg md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  )
}
