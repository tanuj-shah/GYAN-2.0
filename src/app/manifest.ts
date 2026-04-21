import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GYAN — Global Youth Alliance for Nepal',
    short_name: 'GYAN',
    description:
      'GYAN (Global Youth Alliance for Nepal) — connecting Nepali youth worldwide for Nepal\'s national development.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#003893',
    icons: [
      { src: '/icon', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png' },
    ],
    categories: ['education', 'social', 'non-profit'],
    lang: 'en',
  }
}
