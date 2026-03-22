/**
 * Terms of Service Page — GYAN 2.0
 * Server Component: fully static, no DB queries.
 */

import PageHero from '@/components/ui/PageHero'
import { ORG_EMAIL, LEGAL_LAST_UPDATED } from '@/lib/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms of Service — GYAN | Global Youth Alliance for Nepal',
  description:
    'Terms and conditions for using the GYAN platform and services.',
}

export default function TermsOfServicePage() {
  return (
    <>
      <PageHero
        badge="Legal"
        title="Terms of Service"
        subtitle="Terms and conditions for using the GYAN platform"
      />

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 prose prose-gray max-w-none">

          <p className="text-gray-500 text-sm">Last updated: {LEGAL_LAST_UPDATED}</p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">1. Acceptance of Terms</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            By creating an account or using the GYAN (Global Youth Alliance for Nepal) platform,
            you agree to be bound by these Terms of Service. If you do not agree to these terms,
            please do not use our services.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">2. Account Registration</h2>
          <p className="text-gray-600 leading-relaxed mb-2">When registering for an account, you agree to:</p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-4">
            <li>Provide accurate and truthful information</li>
            <li>Maintain the security of your account credentials</li>
            <li>Notify us immediately of any unauthorized use of your account</li>
            <li>Accept responsibility for all activities under your account</li>
          </ul>
          <p className="text-gray-600 leading-relaxed mb-4">
            Accounts are subject to admin approval. We reserve the right to suspend or terminate
            accounts that violate these terms.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">3. Acceptable Use</h2>
          <p className="text-gray-600 leading-relaxed mb-2">You agree not to:</p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-4">
            <li>Use the platform for any unlawful purpose</li>
            <li>Submit false, misleading, or defamatory content</li>
            <li>Harass, abuse, or threaten other community members</li>
            <li>Attempt to gain unauthorized access to other accounts or system resources</li>
            <li>Upload malicious code, spam, or harmful content</li>
            <li>Impersonate another person or organization</li>
          </ul>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">4. User Content</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            You retain ownership of content you submit (blog posts, proposals, profile information).
            By submitting content to GYAN, you grant us a non-exclusive, royalty-free license to
            display and distribute that content on the platform. We reserve the right to review,
            moderate, and remove content that violates these terms.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">5. Community Directory</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            Active members may be listed in the public community directory. Your profile information
            (name, location, profession) may be visible to other members. You can control your
            profile visibility through your dashboard settings.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">6. Donations</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            Donations made through the platform are processed via PayPal. All donations are voluntary
            and non-refundable unless required by applicable law. GYAN is a non-profit initiative and
            donations are used to support our programs and operations.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">7. Limitation of Liability</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            GYAN provides this platform on an &ldquo;as is&rdquo; basis. We make no warranties regarding
            the availability, accuracy, or reliability of the platform. To the maximum extent permitted
            by law, GYAN shall not be liable for any indirect, incidental, or consequential damages
            arising from your use of the platform.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">8. Changes to Terms</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            We may update these Terms of Service from time to time. Continued use of the platform
            after changes are posted constitutes acceptance of the revised terms. We will notify
            registered users of significant changes via email.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">9. Contact Us</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            If you have any questions about these Terms of Service, please contact us at{' '}
            <a href={`mailto:${ORG_EMAIL}`} className="text-royal hover:underline">
              {ORG_EMAIL}
            </a>.
          </p>
        </div>
      </section>
    </>
  )
}
