import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['isomorphic-dompurify'],
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          // CSP is set dynamically in middleware.ts with a per-request nonce
          // (replaces the static 'unsafe-inline' policy that was here before)
        ],
      },
    ]
  },
  images: {
    remotePatterns: [
      {
        // Supabase Storage — profile photos, event images, gallery, blogs
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/**',
      },
      {
        // Supabase Storage (public bucket shorthand)
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default nextConfig;
