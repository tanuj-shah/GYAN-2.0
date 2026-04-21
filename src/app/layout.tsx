import type { Metadata } from 'next'
import { Inter, Outfit } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import AuthProvider from '@/components/providers/AuthProvider'
import FlashMessage from '@/components/ui/FlashMessage'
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
    default: 'GYAN | Global Youth Alliance for Nepal — Official Website',
    template: '%s | GYAN — Global Youth Alliance for Nepal',
  },
  description:
    'GYAN (Global Youth Alliance for Nepal) is the official platform uniting Nepali youth worldwide to drive Nepal\'s development. Join GYAN — connecting, inspiring, and channeling global Nepali youth into mainstream national progress.',
  keywords: [
    'GYAN',
    'GYAN Nepal',
    'GYAN Organization',
    'GYAN Organization Nepal',
    'Global Youth Alliance for Nepal',
    'Global Youth Alliance of Nepalis',
    'GYAN Vision 2035',
    'Nepali Youth Alliance',
    'Nepal Youth Organization',
    'Nepali Diaspora Youth',
    'Global Nepali Youth',
    'Nepal Development',
    'Youth Nepal',
    'Diaspora Nepal',
    'Vision 2035 Nepal',
  ],
  applicationName: 'GYAN',
  authors: [{ name: 'GYAN — Global Youth Alliance for Nepal', url: siteUrl }],
  creator: 'GYAN — Global Youth Alliance for Nepal',
  publisher: 'GYAN — Global Youth Alliance for Nepal',
  category: 'Non-Profit Organization',
  openGraph: {
    title: 'GYAN — Global Youth Alliance for Nepal',
    description:
      'GYAN (Global Youth Alliance for Nepal) unites Nepali youth across the globe to drive Nepal\'s national development. Join our global movement.',
    type: 'website',
    siteName: 'GYAN — Global Youth Alliance for Nepal',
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
      'GYAN (Global Youth Alliance for Nepal) — connecting, inspiring, and channeling Nepali youth worldwide into Nepal\'s mainstream development.',
    images: ['/img/hero_2.webp'],
  },
  alternates: {
    canonical: siteUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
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
        {/* Organization JSON-LD — binds "GYAN" acronym to full name for Knowledge Graph */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              '@id': `${siteUrl}/#organization`,
              name: 'Global Youth Alliance for Nepal',
              alternateName: ['GYAN', 'GYAN Nepal', 'Global Youth Alliance of Nepalis', 'GYAN Organization'],
              legalName: 'Global Youth Alliance for Nepal',
              url: siteUrl,
              logo: {
                '@type': 'ImageObject',
                url: `${siteUrl}/img/GYAN_Logo.png`,
                width: 1392,
                height: 768,
                caption: 'GYAN — Global Youth Alliance for Nepal',
              },
              image: `${siteUrl}/img/GYAN_Logo.png`,
              description:
                'GYAN (Global Youth Alliance for Nepal) is a non-profit organization connecting, inspiring, and channeling the global community of Nepali youth directly into the mainstream development of Nepal.',
              email: 'gyan@ird.com.np',
              foundingLocation: {
                '@type': 'Place',
                name: 'Nepal',
              },
              areaServed: [
                { '@type': 'Country', name: 'Nepal' },
                { '@type': 'Place', name: 'Global' },
              ],
              knowsAbout: [
                'Youth Development',
                'Nepali Diaspora',
                'Nepal Development',
                'Vision 2035',
                'Community Building',
                'National Development',
              ],
              sameAs: [
                process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK,
                process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM,
                process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN,
              ].filter(Boolean),
            }),
          }}
        />
        {/* WebSite JSON-LD — enables Google sitelinks search box & name recognition */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              '@id': `${siteUrl}/#website`,
              url: siteUrl,
              name: 'GYAN — Global Youth Alliance for Nepal',
              alternateName: ['GYAN', 'GYAN Nepal', 'Global Youth Alliance of Nepalis'],
              description:
                'Official website of GYAN (Global Youth Alliance for Nepal) — connecting Nepali youth worldwide for Nepal\'s national development.',
              publisher: { '@id': `${siteUrl}/#organization` },
              inLanguage: 'en-US',
              potentialAction: {
                '@type': 'SearchAction',
                target: {
                  '@type': 'EntryPoint',
                  urlTemplate: `${siteUrl}/blog?q={search_term_string}`,
                },
                'query-input': 'required name=search_term_string',
              },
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
        <SpeedInsights />
      </body>
    </html>
  )
}
