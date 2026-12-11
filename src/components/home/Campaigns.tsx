import Link from 'next/link'
import { Arrow } from '@/components/Arrow'
import { Reveal } from '@/components/Reveal'
import { PosterStrip } from '@/components/work/PosterStrip'
import { designPosts, projects } from '@/content/projects'

const kinds = ['Social media', 'Campaigns', 'Ad creatives', 'Logos', 'Flyers', 'Tickets', 'Merch']
const campaign = projects.find((project) => project.discipline === 'branding-design')

/**
 * Graphic design and marketing on the homepage: real posts in a moving strip,
 * what we make for a brand's channels, and one way to start.
 */
export function Campaigns() {
  if (!designPosts.length) return null
  return (
    <section data-theme="dark" className="nx-campaigns nx-defer" aria-labelledby="campaigns-title">
      <div className="wrap">
        <Reveal className="grid-12 items-end gap-y-8">
          <div className="col-span-4 md:col-span-8">
            <p className="nx-eyebrow mb-5">Graphic design &amp; marketing</p>
            <h2 id="campaigns-title" className="nx-campaigns-title">Made to stop the scroll<span className="text-accent">.</span></h2>
          </div>
          <div className="col-span-4 md:col-span-4">
            <p className="t-lead text-fg">Posts, campaigns, flyers, tickets and merch, in one look for your brand. Planned, designed and rolled out by us.</p>
          </div>
        </Reveal>
      </div>

      <div className="mt-12 md:mt-16">
        <PosterStrip items={designPosts} />
      </div>

      <div className="wrap">
        <p className="nx-campaigns-kinds">
          {kinds.map((kind) => <span key={kind}>{kind}</span>)}
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 md:mt-14">
          <Link href="/contact?service=marketing" className="btn btn-primary">Start a campaign <Arrow /></Link>
          {campaign && <Link href={`/portfolio/${campaign.slug}`} className="link-arrow link-line py-1">See {campaign.name} <Arrow /></Link>}
          <Link href="/services#marketing" className="link-arrow link-line py-1">Design &amp; marketing services <Arrow /></Link>
        </div>
      </div>
    </section>
  )
}
