/**
 * Privacy Policy Page — GYAN 2.0
 * Server Component: fully static, no DB queries.
 */

import PageHero from '@/components/ui/PageHero'
import { ORG_EMAIL, LEGAL_LAST_UPDATED } from '@/lib/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy — GYAN | Global Youth Alliance for Nepal',
  description:
    'Learn how GYAN collects, uses, and protects your personal information.',
}

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        badge="Legal"
        title="Privacy Policy"
        subtitle="How we collect, use, and protect your information"
      />

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 prose prose-gray max-w-none">

          <p className="text-gray-500 text-sm">Last updated: {LEGAL_LAST_UPDATED}</p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">1. Information We Collect</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            When you register for an account, we collect your name, email address, and optional profile details
            such as your location, profession, and profile photo. When you use our contact form, we collect
            your name, email, and message content.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">2. How We Use Your Information</h2>
          <p className="text-gray-600 leading-relaxed mb-2">We use the information we collect to:</p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-4">
            <li>Create and manage your GYAN account</li>
            <li>Send account verification and security notifications</li>
            <li>Display your profile in the community directory (if you opt in)</li>
            <li>Send newsletter updates (only if you subscribe)</li>
            <li>Respond to contact form inquiries</li>
            <li>Improve our website and services</li>
          </ul>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">3. Data Storage & Security</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            Your data is stored securely using Supabase, which provides encrypted data storage and
            row-level security. We use HTTPS encryption for all data transmission between your browser
            and our servers. Profile photos and uploaded files are stored in secured cloud storage buckets.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">4. Cookies & Tracking</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            We use essential cookies to maintain your authentication session. We do not use third-party
            tracking cookies or advertising pixels. No personal data is shared with advertisers.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">5. Third-Party Services</h2>
          <p className="text-gray-600 leading-relaxed mb-2">We use the following third-party services:</p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-4">
            <li><strong>Supabase</strong> — authentication, database, and file storage</li>
            <li><strong>PayPal</strong> — donation processing (we do not store payment details)</li>
            <li><strong>SMTP email service</strong> — transactional emails (verification, notifications)</li>
          </ul>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">6. Your Rights</h2>
          <p className="text-gray-600 leading-relaxed mb-2">You have the right to:</p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-4">
            <li>Access the personal data we hold about you</li>
            <li>Update or correct your profile information at any time</li>
            <li>Request deletion of your account and associated data</li>
            <li>Unsubscribe from newsletter communications</li>
          </ul>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">7. Data Retention</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            We retain your account data for as long as your account is active. If you request account
            deletion, we will remove your personal data within 30 days. Newsletter subscriber emails are
            retained until you unsubscribe.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">8. Contact Us</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            If you have any questions about this Privacy Policy or wish to exercise your data rights,
            please contact us at{' '}
            <a href={`mailto:${ORG_EMAIL}`} className="text-royal hover:underline">
              {ORG_EMAIL}
            </a>.
          </p>
        </div>
      </section>
    </>
  )
}
