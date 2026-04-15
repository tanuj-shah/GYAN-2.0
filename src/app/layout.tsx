import type { Metadata } from 'next'
import { Inter, Outfit } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import AuthProvider from '@/components/providers/AuthProvider'
import FlashMessage from '@/components/ui/FlashMessage'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
})

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://gyan.org.np'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'GYAN — Global Youth Alliance for Nepal',
    template: '%s — GYAN',
  },
  description:
    'Connecting, Inspiring, & Channeling the global community of Nepali youth directly into the mainstream development of Nepal.',
  keywords: ['Nepal', 'Youth', 'Diaspora', 'Development', 'GYAN', 'Vision 2035', 'Nepali Youth', 'Global Nepali', 'Nepal Development'],
  openGraph: {
    title: 'GYAN — Global Youth Alliance for Nepal',
    description:
      'A premium digital platform connecting global Nepali youth for national development.',
    type: 'website',
    siteName: 'GYAN',
    locale: 'en_US',
    url: siteUrl,
    images: [
      {
        url: '/img/hero_2.webp',
        width: 1200,
        height: 630,
        alt: 'GYAN — Global Youth Alliance for Nepal',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GYAN — Global Youth Alliance for Nepal',
    description:
      'Connecting, Inspiring, & Channeling the global community of Nepali youth directly into the mainstream development of Nepal.',
    images: ['/img/hero_2.webp'],
  },
  alternates: {
    canonical: siteUrl,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} scroll-smooth`}>
      <head>
        {/* Playfair Display — non-blocking */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&display=swap"
        />
        {/* Organization JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'GYAN — Global Youth Alliance for Nepal',
              url: siteUrl,
              logo: `${siteUrl}/img/GYAN_Logo.png`,
              description:
                'Connecting, Inspiring, & Channeling the global community of Nepali youth directly into the mainstream development of Nepal.',
              email: 'gyan@ird.com.np',
              sameAs: [],
            }),
          }}
        />
      </head>
      {/*
        suppressHydrationWarning is required for nonce-based CSP.
        The middleware generates a unique nonce per request (see middleware.ts).
        The server-rendered nonce value differs from what the client sees during
        hydration, causing a mismatch. This attribute tells React to expect that
        difference on <body> — it does NOT mask other hydration issues.
        See: https://nextjs.org/docs/app/building-your-application/configuring/content-security-policy
      */}
      <body className="antialiased" suppressHydrationWarning>
        {/*
          AuthProvider initializes Supabase auth state globally.
          Replaces: PHP session_start() + isLoggedIn() checks.
        */}
        <AuthProvider>
          {/* Skip to main content — keyboard accessibility */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-white focus:text-primary focus:font-bold focus:rounded-lg focus:shadow-lg focus:outline-none"
          >
            Skip to main content
          </a>
          {/* site-bg: sky gradient + SVG noise texture background */}
          <div className="site-bg min-h-screen flex flex-col">
            <Navbar />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
          {/* Global flash toast — replaces PHP getFlashMessage() in header.php */}
          <FlashMessage />
        </AuthProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
