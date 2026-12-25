import type { Metadata } from 'next'
import { Saira } from 'next/font/google'
import { socialImage } from '@/lib/seo'

const display = Saira({ subsets: ['latin'], variable: '--demo-display', display: 'swap' })

export const metadata: Metadata = {
  title: 'KaderBouw NV - Construction Website Demo',
  description: 'Concept demo of a project-led construction site with a project filter and quote form.',
  openGraph: {
    siteName: 'NextX Agency',
    images: [socialImage],
    title: 'KaderBouw NV - Construction Website Demo - NextX Agency',
    description: 'Project-led concept website for a fictional construction company.',
    url: '/examples/business-card-site',
  },
  alternates: { canonical: '/examples/business-card-site' },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={display.variable}>{children}</div>
}
