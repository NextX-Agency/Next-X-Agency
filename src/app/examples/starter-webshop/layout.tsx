import type { Metadata } from 'next'
import { Bagel_Fat_One, Figtree } from 'next/font/google'
import { socialImage } from '@/lib/seo'

const display = Bagel_Fat_One({ subsets: ['latin'], variable: '--demo-display', display: 'swap', weight: '400' })
const text = Figtree({ subsets: ['latin'], variable: '--demo-text', display: 'swap' })

export const metadata: Metadata = {
  title: 'Bloom Boutique - Fashion Commerce Demo',
  description: 'Concept demo of a tropical contemporary boutique with a collection, bag and demo checkout.',
  openGraph: {
    siteName: 'NextX Agency',
    images: [socialImage],
    title: 'Bloom Boutique - Fashion Commerce Demo - NextX Agency',
    description: 'Editorial commerce direction for a fictional clothing boutique.',
    url: '/examples/starter-webshop',
  },
  alternates: { canonical: '/examples/starter-webshop' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${text.variable}`}>{children}</div>
}
