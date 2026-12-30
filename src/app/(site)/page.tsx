import Link from 'next/link'
import { Hero } from '@/components/home/Hero'
import { ClientStrip } from '@/components/home/ClientStrip'
import { NameStudio } from '@/components/home/NameStudio'
import { Process } from '@/components/home/Process'
import { ConceptBrowser } from '@/components/concepts/ConceptBrowser'
import { SpecialtyTiles } from '@/components/SpecialtyTiles'
import { AllWorkTile, ProjectShowcase } from '@/components/work/ProjectShowcase'
import { Arrow } from '@/components/Arrow'
import { Reveal } from '@/components/Reveal'
import { featuredProjects, projects } from '@/content/projects'
import { examples } from '@/content/examples'

const clients = projects.flatMap(({ client, slug }) => (client ? [{ name: client, href: `/portfolio/${slug}` }] : []))

export default function HomePage() {
  return (
    <>
      <Hero />
      <ClientStrip clients={clients} />

      <section className="section" aria-labelledby="specialties-title">
        <div className="wrap">
          <Reveal>
            <h2 id="specialties-title" className="t-h1 mb-10 max-w-[14ch] md:mb-14">What we do</h2>
          </Reveal>
          <SpecialtyTiles />
        </div>
      </section>

      <section aria-labelledby="work-title">
        <h2 id="work-title" className="sr-only">Our work</h2>
        {featuredProjects.map((project, i) => (
          <ProjectShowcase key={project.slug} project={project} flip={i % 2 === 1} />
        ))}
        <div className="wrap grid gap-3 py-3 md:grid-cols-2">
          <AllWorkTile projects={projects} />
          <Link href="/portfolio" className="nx-action" style={{ '--card': 'var(--ink)', '--card-fg': 'var(--paper)' } as React.CSSProperties}>
            <span><strong>Portfolio</strong><span className="mt-2 block font-medium">Every post and flyer on one board</span></span>
            <Arrow className="mb-2 h-4 w-7 flex-none" />
          </Link>
        </div>
      </section>

      <NameStudio />

      <section className="section" aria-labelledby="concept-title">
        <div className="wrap mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 md:mb-14">
          <div>
            <h2 id="concept-title" className="t-h1">Concept Lab</h2>
            <p className="t-lead mt-4 max-w-[34ch]">Working demos for made-up brands.</p>
          </div>
          <Link href="/examples" className="btn btn-quiet">All {examples.length} concepts</Link>
        </div>
        <div className="wrap">
          <ConceptBrowser items={examples} limit={3} />
        </div>
      </section>

      <Process />
    </>
  )
}
