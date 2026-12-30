import type { Metadata } from 'next'
import { Saira } from 'next/font/google'
import { socialImage } from '@/lib/seo'

const display = Saira({ subsets: ['latin'], variable: '--demo-display', display: 'swap' })

export const metadata: Metadata = {
  title: 'KaderBouw NV - Construction Website Demo',
  description: 'Concept demo of a builder on one page: a house that goes up while you scroll, finished work and a quote form.',
  openGraph: {
    siteName: 'NextX Agency',
    images: [socialImage],
    title: 'KaderBouw NV - Construction Website Demo - NextX Agency',
    description: 'Concept website for a fictional construction company, built up from sand to key.',
    url: '/examples/business-card-site',
  },
  alternates: { canonical: '/examples/business-card-site' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={display.variable}>{children}</div>
}
