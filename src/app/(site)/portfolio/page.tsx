import type { Metadata } from 'next'
import Link from 'next/link'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/JsonLd'
import { Arrow } from '@/components/Arrow'
import { WorkCanvas } from '@/components/work/WorkCanvas'
import { projects } from '@/content/projects'

export const metadata: Metadata = pageMetadata({
  title: 'Portfolio: posts, flyers and campaign design',
  description: 'Every graphic design piece by NextX Agency on one board you can drag around: social posts, event campaigns, flyers and tickets for brands in Suriname.',
  path: '/portfolio',
})

export default function PortfolioPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Portfolio', path: '/portfolio' }])} />
      <header className="wrap flex flex-col justify-between gap-x-10 gap-y-4 pb-2 sm:flex-row sm:items-end pt-[calc(var(--nav-h)+1.5rem)]">
        <h1 className="t-h2">Portfolio<span className="text-accent">.</span></h1>
        <Link href="/projects" className="link-arrow link-line">Projects and websites <Arrow /></Link>
      </header>
      <WorkCanvas projects={projects} />
    </>
  )
}
