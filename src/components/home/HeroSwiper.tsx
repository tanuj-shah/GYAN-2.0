'use client'

/**
 * HeroSwiper — Homepage cinematic hero section.
 * Single-slide hero using a plain div (no Swiper library needed).
 * Replaces the hero section in public/index.php.
 */

import Image from 'next/image'
import Link from 'next/link'

export default function HeroSwiper() {
  return (
    <div className="relative bg-black h-[100dvh] w-full overflow-hidden">
      <div className="relative h-full w-full">
        {/* Background image */}
        <div className="absolute inset-0">
          <Image
            src="/img/b.webp"
            alt="GYAN — Uniting Youth for National Development"
            fill
            className="object-cover"
            style={{ filter: 'grayscale(15%) contrast(1.1) brightness(0.7)' }}
            priority
          />
        </div>
        {/* Bottom gradient */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/40 to-transparent" />

        {/* Content */}
        <div className="relative z-30 h-full flex flex-col justify-center items-center px-4 sm:px-8 text-center max-w-7xl mx-auto">
          <span className="text-white font-black tracking-[0.2em] sm:tracking-[0.4em] text-[10px] md:text-sm bg-secondary px-4 py-1.5 md:px-6 md:py-2 rounded-full border border-white/10 mb-6 md:mb-12 block w-fit mx-auto">
            A Global Movement
          </span>

          <h1 className="text-2xl md:text-4xl lg:text-5xl font-black text-white mb-6 md:mb-8 leading-[1.1] tracking-tighter">
            Uniting Youth<br />For<br />
            <span className="text-black">National Development</span>
          </h1>

          <p className="text-gray-300 max-w-2xl text-sm sm:text-base md:text-xl mb-8 md:mb-12 font-medium leading-relaxed opacity-90 px-2 sm:px-4">
            Connecting, Inspiring, &amp; channeling the global community of Nepali youth
            directly into mainstream development of Nepal.
            Make your voice heard. Make your effort count. Make your life meaningful.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 w-full sm:w-auto px-4 sm:px-0">
            <Link
              href="/auth/register"
              className="bg-primary hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs px-8 py-4 md:px-10 md:py-5 rounded-2xl shadow-[0_0_30px_rgba(220,20,60,0.4)] transition-all transform active:scale-95 text-center"
            >
              Join the Movement
            </Link>
            <Link
              href="/about"
              className="bg-white/10 backdrop-blur-md hover:bg-white/20 text-white font-black uppercase tracking-widest text-xs px-8 py-4 md:px-10 md:py-5 rounded-2xl border border-white/20 transition-all text-center"
            >
              Our Vision
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
