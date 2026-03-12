/**
 * EventCard — Reusable event card.
 * Used on Homepage (latest 3 events) and Events listing page.
 */

import Link from 'next/link'
import Image from 'next/image'
import { formatDate } from '@/lib/utils'
import type { Event } from '@/types'

interface EventCardProps {
  event: Event
}

export default function EventCard({ event }: EventCardProps) {
  const excerpt =
    event.description
      ? event.description.replace(/<[^>]*>/g, '').slice(0, 120) + '...'
      : ''

  return (
    <div className="group bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border-[3px] border-[#8B0000] overflow-hidden">
      {/* Image */}
      <div className="relative h-44 overflow-hidden">
        {event.image_url ? (
          <Image
            src={event.image_url}
            alt={event.title}
            fill
            className="object-cover transform group-hover:scale-105 transition-transform duration-700"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <Image
            src="/img/hero_1.png"
            alt={event.title}
            fill
            className="object-cover transform group-hover:scale-105 transition-transform duration-700"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        {/* Date badge */}
        <div className="absolute bottom-4 left-5">
          <span className="text-xs font-black text-white uppercase tracking-widest bg-[#DC143C] px-3 py-1 rounded-md">
            {formatDate(event.event_date)}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        <h3 className="text-lg font-black text-gray-900 mb-2 leading-tight group-hover:text-[#DC143C] transition-colors">
          <Link href={`/events/${event.slug}`}>{event.title}</Link>
        </h3>
        {excerpt && (
          <p className="text-gray-500 text-sm mb-4 line-clamp-2 leading-relaxed">
            {excerpt}
          </p>
        )}
        <Link
          href={`/events/${event.slug}`}
          className="inline-flex items-center text-[#003893] font-black uppercase tracking-widest text-xs group-hover:text-[#DC143C] transition-colors"
        >
          View Event
          <svg
            className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>
        {/* Registration deadline */}
        {event.registration_deadline && event.event_status !== 'past' && (
          <div className="mt-6 pt-5 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-500">
            <svg className="w-3.5 h-3.5 text-[#DC143C] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-bold uppercase tracking-widest">Deadline:</span>
            <span>{formatDate(event.registration_deadline)}</span>
          </div>
        )}
      </div>
    </div>
  )
}
