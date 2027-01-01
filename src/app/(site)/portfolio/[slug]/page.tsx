import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { findProject, projects } from '@/content/projects'
import { ArrowOut } from '@/components/Arrow'
import { Parallax } from '@/components/Parallax'
import { ProjectGallery } from '@/components/work/ProjectGallery'
import { ProjectMini, isPrintWork, projectRelation, toneStyle, toneTheme } from '@/components/work/ProjectShowcase'
import { PosterFan } from '@/components/work/PosterFan'
import { WorkMorph } from '@/components/work/WorkMorph'
import { CampaignBoard } from '@/components/work/CampaignBoard'
import { BrowserFrame, PhoneFrame } from '@/components/work/DeviceFrames'
import { site } from '@/content/site'
import { JsonLd } from '@/components/JsonLd'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

/** A design project's page takes its accent from the work instead of the NextX orange. */
function projectAccent(project: { tone: { accent?: string; accentText?: string } }) {
  if (!project.tone.accent) return undefined
  return {
    '--accent': project.tone.accent,
    '--accent-text': project.tone.accentText ?? project.tone.accent,
    '--accent-fg': '#ffffff',
  } as React.CSSProperties
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = findProject((await params).slug)
  if (!project) return {}
  return pageMetadata({
    title: project.seo?.title ?? project.name,
    description: project.seo?.description ?? project.summary,
    path: `/portfolio/${project.slug}`,
    image: { url: project.cover.src, width: project.cover.width, height: project.cover.height, alt: project.cover.alt },
  })
}

export default async function ProjectPage({ params }: Props) {
  const project = findProject((await params).slug)
  if (!project) notFound()

  // The next two projects, wrapping round, so every page points somewhere new.
  const at = projects.indexOf(project)
  const others = [1, 2].map((step) => projects[(at + step) % projects.length]).filter((item) => item !== project)
  const screens = project.presentation === 'website' || project.presentation === 'software'
  const print = isPrintWork(project)

  const facts = [
    projectRelation(project),
    ...(project.client ? [project.client] : []),
    ...(project.stack ? [project.stack] : []),
    ...(project.year ? [String(project.year)] : []),
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    inLanguage: 'en',
    ...(project.year ? { dateCreated: String(project.year) } : {}),
    name: project.name,
    description: project.summary,
    url: `${site.url}/portfolio/${project.slug}`,
    image: `${site.url}${project.cover.src}`,
    creator: { '@id': `${site.url}/#organization` },
    ...(project.url ? { sameAs: project.url } : {}),
  }

  // The phone view sits in the hero for screen projects, so the gallery holds the other views.
  const images = [...(project.gallery ?? []), ...(project.mobile && !screens ? [project.mobile] : [])]

  return (
    <article>
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbLd([{ name: 'Projects', path: '/projects' }, { name: project.name, path: `/portfolio/${project.slug}` }])} />
      <header data-theme={toneTheme(project)} className="nx-stage" style={toneStyle(project)}>
        <div className="wrap">
          <div className="nx-stage-head nx-page-hero !pb-0">
            <h1 className="t-display">{project.name}</h1>
            <div>
              <p className="nx-stage-line">{project.tagline}</p>
              <p className="nx-stage-kind">
                <Link href="/projects" className="link-line">Projects</Link> / <Link href={`/services#${project.discipline}`} className="link-line">{project.type}</Link>
              </p>
              {project.url && (
                <div className="nx-stage-actions">
                  <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn nx-stage-btn">
                    View live
                    <ArrowOut />
                  </a>
                </div>
              )}
            </div>
          </div>
          {print ? (
            <div className="nx-stage-posters nx-stage-posters-lg">
              <WorkMorph slug={project.slug}>
                <PosterFan images={project.fan!} priority depth={120} decorative={false} sizes="(min-width: 48rem) 28vw, 44vw" />
              </WorkMorph>
            </div>
          ) : (
          <div className="nx-stage-devices">
            <Parallax className="nx-stage-browser" distance={50}>
              <WorkMorph slug={project.slug}>
                <BrowserFrame label={project.host}>
                  <Image src={project.cover.src} alt={project.cover.alt} fill priority sizes="(min-width: 90rem) 66rem, (min-width: 48rem) 74vw, 88vw" className="object-cover object-top" />
                </BrowserFrame>
              </WorkMorph>
            </Parallax>
            {screens && project.mobile && (
              <Parallax className="nx-stage-phone" distance={150}>
                <WorkMorph slug={`${project.slug}-phone`} enter>
                  <PhoneFrame>
                    <Image src={project.mobile.src} alt={project.mobile.alt} fill sizes="(min-width: 90rem) 14rem, (min-width: 48rem) 16vw, 27vw" className="object-cover object-top" />
                  </PhoneFrame>
                </WorkMorph>
              </Parallax>
            )}
          </div>
          )}
        </div>
      </header>

      <div className="wrap" style={projectAccent(project)}>
        <div className="section grid-12 gap-y-12">
          <div className="col-span-4 md:col-span-6">
            <p className="text-[1.0625rem] leading-relaxed md:text-[1.375rem] md:leading-snug md:tracking-[-0.015em]">{project.intro}</p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {facts.map((fact) => <li key={fact} className="rounded-full bg-bg-2 px-4 py-2 text-[0.875rem] font-semibold">{fact}</li>)}
            </ul>
            {project.palette && (
              <div className="mt-10">
                <h2 className="t-small mb-3 font-semibold">Palette</h2>
                <ul className="nx-swatches">
                  {project.palette.map((colour) => (
                    <li key={colour.hex}>
                      <span className="nx-swatch" style={{ background: colour.hex }} aria-hidden="true" />
                      <span className="text-[0.8125rem] font-semibold">{colour.name}</span>
                      <span className="num text-[0.75rem] uppercase text-fg-3">{colour.hex}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {project.features && project.features.length > 0 && (
            <div className="col-span-4 md:col-span-5 md:col-start-8">
              <h2 className="t-h3 mb-5">{screens ? 'On the site' : project.presentation === 'marketing' ? 'What we made' : print ? 'In the campaign' : 'In the project'}</h2>
              <ul className="nx-dots">
                {project.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </div>
          )}
        </div>

        {project.video && (
          <section className="pb-[var(--section)]" aria-labelledby="video-title">
            <h2 id="video-title" className="t-h3 mb-5">
              {project.video.title}
            </h2>
            <div className="project-video frame">
              <video controls playsInline preload="none" poster={project.video.poster.src} aria-labelledby="video-title">
                <source src={project.video.src} />
                {project.video.captions && (
                  <track kind="captions" src={project.video.captions} srcLang="en" label="English" default />
                )}
                Your browser does not support this video. <a href={project.video.src}>Open the video</a>
              </video>
            </div>
          </section>
        )}

        {project.sets && project.sets.length > 0 && (
          <div className="pb-[var(--section)]">
            <CampaignBoard sets={project.sets} />
          </div>
        )}

        {print && (
          <div className="nx-cta-card mb-[var(--section)]">
            <div>
              {project.presentation === 'marketing' ? (
                <>
                  <h2 className="t-h2 max-w-[16ch]">Want posts like these?</h2>
                  <p className="t-lead mt-4 max-w-[38ch]">Posts, menus, deals and flyers, designed in your brand’s own look.</p>
                </>
              ) : (
                <>
                  <h2 className="t-h2 max-w-[16ch]">Planning an event or launch?</h2>
                  <p className="t-lead mt-4 max-w-[38ch]">We design the whole campaign: posts, tickets, flyers and merch in one look.</p>
                </>
              )}
            </div>
            <Link href={`/contact?service=${project.discipline}#form-title`} className="btn btn-accent">{project.presentation === 'marketing' ? 'Start your posts' : 'Start your campaign'}</Link>
          </div>
        )}

        {images.length > 0 && (
          <section className="pb-[var(--section)]" aria-label="Project images">
            <ProjectGallery images={images} layout={project.presentation === 'photography' ? 'album' : 'editorial'} />
          </section>
        )}
      </div>

      {others.length > 0 && (
        <section data-theme="dark" className="section" aria-labelledby="more-title">
          <div className="wrap">
            <h2 id="more-title" className="t-h1 mb-10 md:mb-14">More work</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {others.map((item) => <ProjectMini key={item.slug} project={item} />)}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
