import type { MetadataRoute } from 'next'
import { site } from '@/content/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: 'Creative agency in Paramaribo: design, marketing, websites and software.',
    lang: 'en',
    start_url: '/',
    display: 'standalone',
    background_color: '#0e0d0c',
    theme_color: '#0e0d0c',
    icons: [
      { src: '/icon-192-v4.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512-v4.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512-maskable-v4.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
