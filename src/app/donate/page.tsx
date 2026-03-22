/**
 * Donate Page — GYAN 2.0
 * Replaces: public/donate.php
 * Server Component: static, PayPal hosted button.
 */

import PageHero from '@/components/ui/PageHero'
import Link from 'next/link'
import { ORG_EMAIL } from '@/lib/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Donate — GYAN | Global Youth Alliance for Nepal',
  description:
    'Support GYAN\'s mission to empower Nepali youth globally. Your donation funds mentorship, community events, and national development programs.',
}

const PAYPAL_BUTTON_ID = process.env.NEXT_PUBLIC_PAYPAL_BUTTON_ID || 'LKNRRNPS7Y8VL'

const IMPACT_ITEMS = [
  { amount: '$25', impact: 'Funds a youth workshop for 5 students' },
  { amount: '$50', impact: 'Sponsors one mentorship session' },
  { amount: '$100', impact: 'Covers a community event for 20 members' },
  { amount: '$500', impact: 'Fully sponsors a leadership program seat' },
]

export default function DonatePage() {
  return (
    <div className="min-h-screen">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <PageHero
        badge="Support GYAN"
        title="Donate"
        subtitle="Your generosity fuels the dreams of thousands of Nepali youth across the globe. Every contribution — large or small — creates real, lasting change."
      />

      {/* ── Main Content ─────────────────────────────────────── */}
      <section className="py-16 md:py-32">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-start">

            {/* Left: Info + Impact */}
            <div>
              <span className="text-primary font-black uppercase tracking-widest text-xs mb-4 block">
                Why Donate
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-tighter mb-6">
                Your Gift Transforms Lives
              </h2>
              <p className="text-gray-600 leading-relaxed mb-8">
                GYAN is a registered non-profit initiative under <strong>IRD Nepal</strong>. Every dollar donated goes directly into programs that uplift Nepali youth — from leadership training and startup incubation to community events and grassroots development.
              </p>
              <p className="text-gray-600 leading-relaxed mb-10">
                All donations are processed securely through PayPal. You will receive a receipt for tax purposes upon completion.
              </p>

              {/* Impact table */}
              <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4">Your Impact</h3>
              <div className="space-y-3">
                {IMPACT_ITEMS.map(({ amount, impact }) => (
                  <div key={amount} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <span className="text-lg font-black text-primary w-16 flex-shrink-0">{amount}</span>
                    <span className="text-gray-600 text-sm">{impact}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Donation Card */}
            <div>
              <div className="bg-white rounded-2xl md:rounded-[2.5rem] border-[3px] border-maroon shadow-xl p-6 md:p-10">
                {/* Organization Info */}
                <div className="text-center mb-8 pb-8 border-b border-gray-100">
                  <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-2">IRD Nepal</h3>
                  <p className="text-gray-500 text-sm">Institute for Research and Development</p>
                  <p className="text-xs text-gray-400 mt-1">Registered Non-Profit | Tax Deductible</p>
                </div>

                {/* Contact info */}
                <div className="space-y-3 mb-8 text-sm text-gray-600">
                  <div className="flex items-center gap-3">
                    <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span>{ORG_EMAIL}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>123 Innovation Drive, Kathmandu, Nepal</span>
                  </div>
                </div>

                {/* PayPal Button */}
                <div className="text-center mb-6">
                  <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-4">Donate Securely via PayPal</p>
                  <form action="https://www.paypal.com/donate" method="post" target="_blank">
                    <input type="hidden" name="hosted_button_id" value={PAYPAL_BUTTON_ID} />
                    <button
                      type="submit"
                      className="w-full bg-[#0070BA] hover:bg-[#003087] text-white font-black uppercase tracking-widest text-sm px-8 py-5 rounded-2xl shadow-lg transition-all duration-300 flex items-center justify-center gap-3"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zm14.146-14.42a3.35 3.35 0 0 0-.607-.541c-.013.076-.026.175-.041.254-.93 4.778-4.005 7.201-9.138 7.201h-2.19a.563.563 0 0 0-.556.479l-1.187 7.527h-.506l-.24 1.516a.56.56 0 0 0 .554.647h3.882c.46 0 .85-.334.922-.788.06-.26.76-4.852.816-5.09a.932.932 0 0 1 .923-.788h.58c3.76 0 6.705-1.528 7.565-5.946.36-1.847.174-3.388-.777-4.471z" />
                      </svg>
                      Donate with PayPal
                    </button>
                  </form>
                </div>

                <p className="text-xs text-gray-400 text-center leading-relaxed">
                  You will be redirected to PayPal&apos;s secure payment portal. All major credit cards accepted.
                </p>
              </div>

              {/* Partnership CTA */}
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-500 mb-3">Interested in a larger partnership?</p>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs hover:text-red-700 transition-colors"
                >
                  Partner With GYAN
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}
