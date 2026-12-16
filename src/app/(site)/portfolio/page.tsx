import type { Metadata } from 'next'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/JsonLd'
import Link from 'next/link'
import { Arrow } from '@/components/Arrow'
import { ConceptStrip } from '@/components/ConceptStrip'
import { PortfolioIndex } from '@/components/work/PortfolioIndex'
import { projects } from '@/content/projects'

export const metadata: Metadata = pageMetadata({
  title: 'Portfolio: design, websites and campaigns',
  description:
    'Graphic design, websites and webshops by NextX Agency: the Back to 2K16 event campaign, Bhaggoes Car Palace, Shop NextX and more.',
  path: '/portfolio',
})

export default function WorkPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Portfolio', path: '/portfolio' }])} />
      <header data-theme="dark">
        <div className="wrap nx-page-hero">
          <h1 className="t-display max-w-[11ch]">Made for real brands<span className="text-accent">.</span></h1>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <p className="t-lead max-w-[34ch] text-fg">Campaigns, websites and software for our clients, and for our own shop.</p>
            <Link href="/canvas" className="btn btn-quiet">Design canvas <Arrow /></Link>
          </div>
        </div>
      </header>

      <PortfolioIndex projects={projects} />

      <section data-theme="dark" className="section" aria-labelledby="concepts-title">
        <div className="wrap mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 md:mb-14">
          <div>
            <h2 id="concepts-title" className="t-h1">Concept Lab<span className="text-accent">.</span></h2>
            <p className="t-lead mt-4 max-w-[30ch]">Working demos for made-up brands.</p>
          </div>
          <Link href="/examples" className="btn btn-quiet">All concepts <Arrow /></Link>
        </div>
        <ConceptStrip />
      </section>
    </>
  )
}
