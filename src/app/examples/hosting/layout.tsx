import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import { socialImage } from '@/lib/seo'

const display = Geist({ subsets: ['latin'], variable: '--demo-display', display: 'swap' })

export const metadata: Metadata = {
  title: 'Hosting Panel - Concept Demo',
  description: 'Break a fictional website and put last night back with one tap. Backups, uptime, storage and SSL in plain words.',
  openGraph: {
    siteName: 'NextX Agency',
    images: [socialImage],
    title: 'Hosting Panel - Concept Demo - NextX Agency',
    description: 'A concept hosting panel: break a website and put it back with one tap.',
    url: '/examples/hosting',
  },
  alternates: { canonical: '/examples/hosting' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={display.variable}>{children}</div>
}
