/**
 * EventCard — Reusable event card.
 * Used on Homepage (latest 3 events) and Events listing page.
 */

import Link from 'next/link'
import Image from 'next/image'
import { formatDate } from '@/lib/utils'
import { FALLBACK_IMAGES } from '@/lib/constants'
import EventCountdown from '@/components/events/EventCountdown'
import type { Event } from '@/types'

interface EventCardProps {
  event: Event
}

export default function EventCard({ event }: EventCardProps) {
  const isPast = new Date(event.event_date) < new Date()
  const excerpt =
    event.description
      ? event.description.replace(/<[^>]*>/g, '').slice(0, 120) + '...'
      : ''

  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-slate-200/60 overflow-hidden flex flex-col h-full">
      {/* Image — clickable, links to event page */}
      <Link href={`/events/${event.slug}`} className="relative h-48 overflow-hidden flex-shrink-0 block cursor-pointer">
        {event.image_url ? (
          <Image
            src={event.image_url}
            alt={event.title}
            fill
            className="object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <Image
            src={FALLBACK_IMAGES.event}
            alt={event.title}
            fill
            className="object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-80" />
        {/* Date badge */}
        <div className="absolute top-4 left-4">
          <span className="text-[10px] font-bold text-slate-800 uppercase tracking-wider bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm">
            {formatDate(event.event_date)}
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="p-6 flex-1 flex flex-col">
        <h3 className="text-xl font-semibold text-slate-900 mb-3 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
          <Link href={`/events/${event.slug}`}>{event.title}</Link>
        </h3>
        {excerpt && (
          <p className="text-slate-500 text-sm mb-6 line-clamp-2 leading-relaxed flex-1">
            {excerpt}
          </p>
        )}
        
        {!isPast && (
          <div className="mb-5">
            <EventCountdown eventDate={event.event_date} />
          </div>
        )}

        <div className="mt-auto">
          <Link
            href={`/events/${event.slug}`}
            className="inline-flex items-center text-blue-600 font-semibold text-sm group-hover:text-blue-700 transition-colors"
          >
            View Event
            <svg
              className="w-4 h-4 ml-1.5 transform group-hover:translate-x-1 transition-transform"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
          
          {/* Registration info — only shown when registration was configured */}
          {event.registration_url && !isPast && (() => {
            if (!event.registration_enabled) {
              return (
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs">
                  <svg className="w-4 h-4 text-rose-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <span className="font-medium text-rose-600">Registration Closed</span>
                </div>
              )
            }

            const deadlinePast = event.registration_deadline
              ? new Date(event.registration_deadline) < new Date()
              : false

            if (deadlinePast) {
              return (
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs">
                  <svg className="w-4 h-4 text-rose-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <span className="font-medium text-rose-600">Registration Closed</span>
                </div>
              )
            }

            return (
              <div className="mt-5 pt-4 border-t border-slate-100 space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <svg className="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium text-emerald-600">Registration Open</span>
                </div>
                {event.registration_deadline && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 pl-6">
                    <span className="font-medium">Deadline:</span>
                    <span>{formatDate(event.registration_deadline)}</span>
                  </div>
                )}
              </div>
            )
          })()}
        </div>
      </div>
    </div>
  )
}
