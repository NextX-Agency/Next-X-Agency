import type { Metadata } from 'next'
import { Public_Sans } from 'next/font/google'
import { socialImage } from '@/lib/seo'

const display = Public_Sans({ subsets: ['latin'], variable: '--demo-display', display: 'swap' })

export const metadata: Metadata = {
  title: 'Warung Indah in Google - SEO Concept',
  description: 'Watch a fictional restaurant climb in Google week by week, and see what that means in visitors.',
  openGraph: {
    siteName: 'NextX Agency',
    images: [socialImage],
    title: 'Warung Indah in Google - SEO Concept - NextX Agency',
    description: 'A concept SEO dashboard in plain words: places in Google, visitors a week and what to write next.',
    url: '/examples/seo',
  },
  alternates: { canonical: '/examples/seo' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={display.variable}>{children}</div>
}
