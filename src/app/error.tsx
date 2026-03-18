'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section className="py-20 md:py-32 animate-fade-in">
      <div className="max-w-2xl mx-auto px-6 text-center">
        <span className="text-primary font-black uppercase tracking-widest text-xs mb-4 block">
          Something Went Wrong
        </span>

        <h1
          className="text-6xl md:text-7xl font-black text-gray-900 tracking-tighter leading-none mb-6"
          style={{ fontFamily: "'Times New Roman', Times, serif" }}
        >
          Oops!
        </h1>

        <p className="text-gray-500 text-lg leading-relaxed mb-10">
          An unexpected error occurred. Please try again or return to the homepage.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={reset}
            className="bg-primary hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs px-10 py-4 rounded-2xl shadow-[0_0_30px_rgba(220,20,60,0.3)] transition-all cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="bg-white text-gray-900 hover:bg-gray-100 font-black uppercase tracking-widest text-xs px-10 py-4 rounded-2xl shadow-xl transition-all border border-gray-200"
          >
            Go Home
          </Link>
        </div>
      </div>
    </section>
  )
}
