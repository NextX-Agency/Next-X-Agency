import type { Metadata } from 'next'
import Link from 'next/link'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/JsonLd'
import { Arrow } from '@/components/Arrow'
import { WorkCanvas } from '@/components/work/WorkCanvas'
import { projects } from '@/content/projects'

export const metadata: Metadata = pageMetadata({
  title: 'Design canvas: posts, flyers and campaigns',
  description: 'Every graphic design piece by NextX Agency on one board you can drag around: social posts, event campaigns, flyers and tickets for brands in Suriname.',
  path: '/canvas',
})

export default function CanvasPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Portfolio', path: '/portfolio' }, { name: 'Design canvas', path: '/canvas' }])} />
      <header className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pb-2 pt-[calc(var(--nav-h)+1.5rem)]">
        <h1 className="t-h2">Design canvas<span className="text-accent">.</span></h1>
        <Link href="/portfolio" className="link-arrow link-line">All projects <Arrow /></Link>
      </header>
      <WorkCanvas projects={projects} />
    </>
  )
}
