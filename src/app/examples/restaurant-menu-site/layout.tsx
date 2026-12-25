import type { Metadata } from 'next'
import { Hind, Shrikhand } from 'next/font/google'
import { socialImage } from '@/lib/seo'

const display = Shrikhand({ subsets: ['latin'], variable: '--demo-display', display: 'swap', weight: '400' })
const text = Hind({ subsets: ['latin'], variable: '--demo-text', display: 'swap', weight: ['400', '500', '600', '700'] })

export const metadata: Metadata = {
  title: 'Warung Indah - Restaurant Website Demo',
  description: 'Concept demo of a Surinamese menu with open status and a booking flow.',
  openGraph: {
    siteName: 'NextX Agency',
    images: [socialImage],
    title: 'Warung Indah - Restaurant Website Demo - NextX Agency',
    description: 'Food-first concept website for a fictional warung in Paramaribo.',
    url: '/examples/restaurant-menu-site',
  },
  alternates: { canonical: '/examples/restaurant-menu-site' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${text.variable}`}>{children}</div>
}
