import type { Metadata } from 'next'
import { Onest } from 'next/font/google'
import { socialImage } from '@/lib/seo'

const display = Onest({ subsets: ['latin'], variable: '--demo-display', display: 'swap' })

export const metadata: Metadata = {
  title: 'ShopPlaza UX Audit - Concept Case',
  description: 'Try to buy headphones in a fictional webshop, feel where the checkout goes wrong and try the repaired version.',
  openGraph: {
    siteName: 'NextX Agency',
    images: [socialImage],
    title: 'ShopPlaza UX Audit - Concept Case - NextX Agency',
    description: 'A concept audit: five reasons people leave the cart behind, before and after on the same phone.',
    url: '/examples/ux-ui-design',
  },
  alternates: { canonical: '/examples/ux-ui-design' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={display.variable}>{children}</div>
}
