import type { Metadata } from 'next'
import { Caprasimo, Hanken_Grotesk } from 'next/font/google'
import { socialImage } from '@/lib/seo'

const display = Caprasimo({ subsets: ['latin'], variable: '--demo-display', display: 'swap', weight: '400' })
const text = Hanken_Grotesk({ subsets: ['latin'], variable: '--demo-text', display: 'swap' })

export const metadata: Metadata = {
  title: 'Savana Coffee - Brand Identity Demo',
  description: 'Editorial brand identity concept demo with a system, packaging and brand voice.',
  openGraph: {
    siteName: 'NextX Agency',
    images: [socialImage],
    title: 'Savana Coffee - Brand Identity Demo - NextX Agency',
    description: 'Brand world for a fictional coffee brand.',
    url: '/examples/logo-branding',
  },
  alternates: { canonical: '/examples/logo-branding' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${text.variable}`}>{children}</div>
}
