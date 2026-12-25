import type { Metadata } from 'next'
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from 'next/font/google'
import { socialImage } from '@/lib/seo'

const display = Sofia_Sans({ subsets: ['latin'], variable: '--demo-display', display: 'swap' })
const text = Sofia_Sans_Extra_Condensed({ subsets: ['latin'], variable: '--demo-text', display: 'swap' })

export const metadata: Metadata = {
  title: 'TechMart SUR - Electronics Commerce Demo',
  description: 'Concept demo of an electronics catalogue with search, filters, product details and a cart.',
  openGraph: {
    siteName: 'NextX Agency',
    images: [socialImage],
    title: 'TechMart SUR - Electronics Commerce Demo - NextX Agency',
    description: 'Functional commerce direction for a fictional electronics store.',
    url: '/examples/larger-webshop',
  },
  alternates: { canonical: '/examples/larger-webshop' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${text.variable}`}>{children}</div>
}
