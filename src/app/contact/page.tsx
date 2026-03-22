/**
 * Contact Page — GYAN 2.0
 * Replaces: public/contact.php
 * Server Component layout + 'use client' ContactForm component.
 */

import PageHero from '@/components/ui/PageHero'
import ContactForm from '@/components/contact/ContactForm'
import { ORG_EMAIL } from '@/lib/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact — GYAN | Global Youth Alliance for Nepal',
  description:
    'Get in touch with GYAN. We\'d love to hear from you — whether you\'re interested in membership, partnerships, or just want to connect.',
}

const INFO_CARDS = [
  {
    title: 'Email Us',
    value: ORG_EMAIL,
    sub: 'We respond within 24 hours',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    ),
    color: 'text-primary',
    bg: 'bg-red-50',
  },
  {
    title: 'Our Office',
    value: '123 Innovation Drive',
    sub: 'Kathmandu, Nepal',
    icon: (
      <>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </>
    ),
    color: 'text-secondary',
    bg: 'bg-blue-50',
  },
  {
    title: 'Working Hours',
    value: 'Mon – Fri',
    sub: '9:00 AM – 6:00 PM NPT',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    ),
    color: 'text-green-600',
    bg: 'bg-green-50',
  },
]

const SOCIALS = [
  {
    name: 'Telegram',
    href: '#',
    icon: (
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248l-2.01 9.478c-.149.658-.537.818-1.084.508l-3-2.21-1.447 1.393c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L7.48 14.366l-2.95-.924c-.641-.2-.653-.641.136-.949l11.514-4.44c.535-.194 1.003.13.382.195z" />
    ),
  },
  {
    name: 'Discord',
    href: '#',
    icon: (
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057.1 18.08.114 18.1.134 18.116a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
    ),
  },
  {
    name: 'YouTube',
    href: '#',
    icon: (
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    ),
  },
]

export default function ContactPage() {
  return (
    <div className="min-h-screen">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <PageHero
        badge="Get in Touch"
        title="Contact Us"
        subtitle="Have a question, idea, or want to partner with us? We'd love to hear from you. Our team typically responds within 24 hours."
      />

      {/* ── Main Content ─────────────────────────────────────── */}
      <section className="py-16 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16">

            {/* Left: Info */}
            <div>
              <span className="text-primary font-black uppercase tracking-widest text-xs mb-4 block">
                Reach Out
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-tighter mb-4">
                We&apos;re Here for You
              </h2>
              <p className="text-gray-500 leading-relaxed mb-12">
                Whether you want to join the alliance, propose a partnership, share feedback, or simply learn more about our work — we&apos;re always ready to connect.
              </p>

              {/* Info Cards */}
              <div className="space-y-4 mb-12">
                {INFO_CARDS.map(({ title, value, sub, icon, color, bg }) => (
                  <div key={title} className="flex items-center gap-5 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className={`w-12 h-12 ${bg} ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        {icon}
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{title}</h3>
                      <p className="text-gray-900 font-bold text-sm mt-0.5">{value}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Social Links — only shown when real URLs are configured */}
              {SOCIALS.filter(s => s.href !== '#').length > 0 && (
                <div>
                  <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Follow &amp; Connect</h3>
                  <div className="flex gap-3">
                    {SOCIALS.filter(s => s.href !== '#').map(({ name, href, icon }) => (
                      <a
                        key={name}
                        href={href}
                        aria-label={name}
                        className="w-12 h-12 bg-gray-100 hover:bg-primary text-gray-500 hover:text-white rounded-xl flex items-center justify-center transition-all duration-300"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          {icon}
                        </svg>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Contact Form */}
            <div>
              <div className="bg-white rounded-2xl md:rounded-[2.5rem] border-[3px] border-maroon shadow-xl p-6 md:p-10">
                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-2">Send a Message</h3>
                <p className="text-gray-500 text-sm mb-8">Fill in the form and we&apos;ll get back to you as soon as possible.</p>
                <ContactForm />
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  )
}
