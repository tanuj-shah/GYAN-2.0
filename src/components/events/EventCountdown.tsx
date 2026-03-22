'use client'

/**
 * EventCountdown — Real-time countdown timer for upcoming events.
 * Updates every second via setInterval.
 * Replaces the Alpine.js countdown in events.php / event.php.
 */

import { useState, useEffect } from 'react'

interface EventCountdownProps {
  eventDate: string
}

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
  expired: boolean
}

function calculateTimeLeft(eventDate: string): TimeLeft {
  const diff = new Date(eventDate).getTime() - Date.now()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  }
}

export default function EventCountdown({ eventDate }: EventCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null)

  useEffect(() => {
    // Only calculate on the client to avoid SSR/hydration mismatch
    setTimeLeft(calculateTimeLeft(eventDate))
    const interval = setInterval(() => {
      setTimeLeft(calculateTimeLeft(eventDate))
    }, 1000)
    return () => clearInterval(interval)
  }, [eventDate])

  // Render a stable placeholder until the client has mounted
  if (timeLeft === null) {
    return (
      <div className="flex gap-3 justify-center">
        {['Days', 'Hours', 'Mins', 'Secs'].map(label => (
          <div key={label} className="text-center">
            <div className="bg-gray-900 text-white rounded-xl px-3 py-2 min-w-[52px]">
              <span className="text-2xl font-black tabular-nums leading-none block">--</span>
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1 block">{label}</span>
          </div>
        ))}
      </div>
    )
  }

  if (timeLeft.expired) {
    return (
      <div className="text-center py-4">
        <span className="text-sm font-black uppercase tracking-widest text-gray-500">
          This event has passed
        </span>
      </div>
    )
  }

  const units = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Mins', value: timeLeft.minutes },
    { label: 'Secs', value: timeLeft.seconds },
  ]

  return (
    <div>
      <div className="flex gap-3 justify-center">
        {units.map(({ label, value }) => (
          <div key={label} className="text-center">
            <div className="bg-gray-900 text-white rounded-xl px-3 py-2 min-w-[52px]">
              <span className="text-2xl font-black tabular-nums leading-none block">
                {String(value).padStart(2, '0')}
              </span>
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1 block">
              {label}
            </span>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-gray-400 text-center mt-2 tracking-wider">
        {Intl.DateTimeFormat().resolvedOptions().timeZone} (local time)
      </p>
    </div>
  )
}
