import type { Metadata } from 'next'
import { Red_Hat_Display } from 'next/font/google'
import { socialImage } from '@/lib/seo'

const display = Red_Hat_Display({ subsets: ['latin'], variable: '--demo-display', display: 'swap' })

export const metadata: Metadata = {
  title: 'DentaCare Paramaribo - Dental Website Demo',
  description: 'Concept demo of a calm dental practice with treatments, practical information and a booking flow.',
  openGraph: {
    siteName: 'NextX Agency',
    images: [socialImage],
    title: 'DentaCare Paramaribo - Dental Website Demo - NextX Agency',
    description: 'Accessible concept website for a fictional dental practice.',
    url: '/examples/service-website',
  },
  alternates: { canonical: '/examples/service-website' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={display.variable}>{children}</div>
}
