import type { Metadata } from 'next'
import { Caprasimo, Hanken_Grotesk } from 'next/font/google'
import { socialImage } from '@/lib/seo'

const display = Caprasimo({ subsets: ['latin'], variable: '--demo-display', display: 'swap', weight: '400' })
const text = Hanken_Grotesk({ subsets: ['latin'], variable: '--demo-text', display: 'swap' })

export const metadata: Metadata = {
  title: 'Savana Coffee - Social Ads Demo',
  description: 'Concept demo of a monthly design package: feed ads, story format, a print-ready flyer and a profile set, in a theme of your choice.',
  openGraph: {
    siteName: 'NextX Agency',
    images: [socialImage],
    title: 'Savana Coffee - Social Ads Demo - NextX Agency',
    description: 'Ads, stories, flyer and profile set for a fictional coffee brand.',
    url: '/examples/social-ads',
  },
  alternates: { canonical: '/examples/social-ads' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${text.variable}`}>{children}</div>
}
