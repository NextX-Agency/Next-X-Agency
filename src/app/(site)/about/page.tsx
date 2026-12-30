import type { Metadata } from 'next'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/JsonLd'
import Link from 'next/link'
import { site } from '@/content/site'
import { projects } from '@/content/projects'
import { IdentitySheet } from '@/components/IdentitySheet'
import { LocalTime } from '@/components/LocalTime'
import { PaperFold } from '@/components/PaperFold'
import { SpecialtyTiles } from '@/components/SpecialtyTiles'
import { AllWorkTile, ProjectMini } from '@/components/work/ProjectShowcase'

export const metadata: Metadata = pageMetadata({
  title: 'Design and marketing agency in Suriname',
  description:
    'NextX is a design and marketing agency in Paramaribo for graphic design, websites and custom software, with one point of contact and clear agreements up front.',
  path: '/about',
})

const principles = [
  { title: 'Agreed up front', text: 'What you get, what it costs and when it is ready.' },
  { title: 'One point of contact', text: 'On WhatsApp, by email or in person in Paramaribo.' },
  { title: 'One look everywhere', text: 'Your logo, posts, flyers and website made by the same team.' },
  { title: 'Only real work', text: 'Experiments live separately in the Concept Lab.' },
]

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'About', path: '/about' }])} />
      <header data-theme="dark" className="overflow-hidden">
        <div className="wrap nx-page-hero grid-12 items-center gap-y-12">
          <div className="col-span-4 md:col-span-7">
            <h1 className="t-display max-w-[9ch]">Seen, heard and built<span className="text-accent">.</span></h1>
            <p className="t-lead max-w-[30ch] text-fg">We are a design and marketing agency in {site.location.city}, {site.location.country}. We also build websites and custom software.</p>
          </div>
          <div className="col-span-4 md:col-span-5 md:col-start-8">
            <div className="aspect-[4/3] md:rotate-[3deg]"><IdentitySheet /></div>
          </div>
        </div>
      </header>

      <section className="section" aria-labelledby="specialties-title">
        <div className="wrap">
          <h2 id="specialties-title" className="t-h1 mb-10 md:mb-14">What we make</h2>
          <SpecialtyTiles />
        </div>
      </section>

      <section className="section bg-bg-2" aria-labelledby="principles-title">
        <div className="wrap grid-12 gap-y-10">
          <div className="col-span-4 md:col-span-5">
            <h2 id="principles-title" className="t-h1">How we work</h2>
            {/* The first idea gets crumpled up and folded again until it flies. */}
            <PaperFold frames={['ball', 'flat', 'corners', 'point', 'half', 'plane']} className="mt-10 max-w-[30rem]" sizes="(min-width: 48rem) 36vw, 90vw" />
          </div>
          <ul className="col-span-4 grid gap-9 md:col-span-7 md:gap-12">
            {principles.map((item) => (
              <li key={item.title}>
                <span className="t-h2 block">{item.title}</span>
                <span className="t-lead mt-2 block">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="own-title">
        <div className="wrap">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
            <h2 id="own-title" className="t-h1">Our work</h2>
            <Link href="/projects" className="btn btn-quiet">All projects</Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {projects.map((project) => <ProjectMini key={project.slug} project={project} />)}
            {/* Closes an odd row, so the grid never ends on an empty half. */}
            {projects.length % 2 === 1 && <AllWorkTile projects={projects} />}
          </div>
        </div>
      </section>

      <section data-theme="dark" aria-labelledby="place-title">
        <div className="wrap section flex flex-wrap items-end justify-between gap-10">
          <h2 id="place-title" className="t-h1 max-w-[14ch]">
            {site.location.city}, now <span className="text-accent"><LocalTime /></span>
          </h2>
          <p className="t-lead max-w-[24ch]">Meet us in person in {site.location.city}, {site.location.country}, or message us on WhatsApp.</p>
        </div>
      </section>
    </>
  )
}
