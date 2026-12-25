import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import { socialImage } from '@/lib/seo'

const display = Geist({ subsets: ['latin'], variable: '--demo-display', display: 'swap' })

export const metadata: Metadata = {
  title: 'Hosting Panel - Infrastructure UI Demo',
  description: 'Concept demo of a calm hosting panel for sites, domains, backups and logs.',
  openGraph: {
    siteName: 'NextX Agency',
    images: [socialImage],
    title: 'Hosting Panel - Infrastructure UI Demo - NextX Agency',
    description: 'Operational interface for a fictional hosting environment.',
    url: '/examples/hosting',
  },
  alternates: { canonical: '/examples/hosting' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={display.variable}>{children}</div>
}
