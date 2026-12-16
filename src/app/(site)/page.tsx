import Link from 'next/link'
import { Hero } from '@/components/home/Hero'
import { Process } from '@/components/home/Process'
import { ConceptBrowser } from '@/components/concepts/ConceptBrowser'
import { SpecialtyTiles } from '@/components/SpecialtyTiles'
import { AllWorkTile, ProjectShowcase } from '@/components/work/ProjectShowcase'
import { Arrow } from '@/components/Arrow'
import { Reveal } from '@/components/Reveal'
import { featuredProjects, projects } from '@/content/projects'
import { examples } from '@/content/examples'

export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="section" aria-labelledby="specialties-title">
        <div className="wrap">
          <Reveal>
            <h2 id="specialties-title" className="t-h1 mb-10 max-w-[14ch] md:mb-14">What we do<span className="text-accent">.</span></h2>
          </Reveal>
          <SpecialtyTiles />
        </div>
      </section>

      <section aria-labelledby="work-title" className="nx-defer">
        <h2 id="work-title" className="sr-only">Our work</h2>
        {featuredProjects.map((project, i) => (
          <ProjectShowcase key={project.slug} project={project} flip={i % 2 === 1} />
        ))}
        <div className="wrap grid gap-3 py-3 md:grid-cols-2">
          <AllWorkTile projects={projects} />
          <Link href="/canvas" className="nx-action" style={{ '--card': 'var(--ink)', '--card-fg': 'var(--paper)' } as React.CSSProperties}>
            <strong>Design canvas</strong>
            <Arrow className="mb-2 h-4 w-7 flex-none" />
          </Link>
        </div>
      </section>

      <section className="section nx-defer" aria-labelledby="concept-title">
        <div className="wrap mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 md:mb-14">
          <div>
            <h2 id="concept-title" className="t-h1">Concept Lab<span className="text-accent">.</span></h2>
            <p className="t-lead mt-4 max-w-[34ch]">Working demos for made-up brands.</p>
          </div>
          <Link href="/examples" className="btn btn-quiet">All {examples.length} concepts <Arrow /></Link>
        </div>
        <div className="wrap">
          <ConceptBrowser items={examples} limit={3} />
        </div>
      </section>

      <Process />
    </>
  )
}
