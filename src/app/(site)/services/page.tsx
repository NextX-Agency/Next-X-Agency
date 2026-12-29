import type { Metadata } from 'next'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/JsonLd'
import Image from 'next/image'
import Link from 'next/link'
import { Arrow } from '@/components/Arrow'
import { specialties, supportingDisciplines } from '@/content/disciplines'
import { softwareKinds } from '@/content/software'
import { SpecialtyTiles } from '@/components/SpecialtyTiles'
import { ProjectMini } from '@/components/work/ProjectShowcase'
import { BrowserFrame } from '@/components/work/DeviceFrames'
import { findExample } from '@/content/examples'
import { designPosts, featuredProjects, projects } from '@/content/projects'
import { PosterStrip } from '@/components/work/PosterStrip'
import { SocialPost } from '@/components/work/SocialPost'
import {
  formatAmount,
  includedEverywhere,
  serviceCategories,
  type Service,
  type ServiceCategory,
} from '@/content/services'

export const metadata: Metadata = pageMetadata({
  title: 'Web design, logos and marketing in Suriname',
  description: 'Web design, graphic design, social media marketing and custom software for businesses in Suriname, with packages and prices in USD.',
  path: '/services',
  languages: { en: '/services', nl: '/nl' },
})

const category = (id: string) => serviceCategories.find((item) => item.id === id)!
const subscriptions = category('website-subscriptions')
const graphicDesign = category('graphic-design')
const websites = category('websites')
const webshops = category('e-commerce')
const marketingServices = category('marketing-services')
const extraPackages = serviceCategories.filter((item) => !['websites', 'e-commerce', 'website-subscriptions', 'creative-production', 'graphic-design', 'marketing-services'].includes(item.id))
const [design, marketing, web, software] = specialties

/** Published design work: its posts feed the strip, the projects link below it. */
const designProjects = projects.filter((project) => project.fan?.length)
/** Client posts for the marketing section: the strip above it already shows the event campaign. */
const marketingFeed = projects.filter((project) => project.presentation === 'marketing' && project.fan?.length).slice(0, 3).map((project) => project.fan![2])
const designKinds = ['Logos', 'Brand identities', 'Social posts', 'Event campaigns', 'Flyers & posters', 'Tickets', 'Merch']

/** A service as a filled tile: name and price up front, the details one tap away. */
function PriceTile({ service }: { service: Service }) {
  const example = service.example ? findExample(service.example) : undefined
  const price = service.price
  return (
    <details className="nx-price">
      <summary>
        <span className="t-h3">{service.name}{' '}{service.badges?.map((badge) => <em key={badge} className="nx-badge">{badge}</em>)}</span>
        <span className="t-small">{service.summary}</span>
        <span className={'label' in price ? 'nx-price-amount nx-price-quote' : 'nx-price-amount'}>
          {'label' in price ? price.label : (
            <>
              {price.from && <small className="!ml-0 mr-[.35em]">from</small>}
              {price.was && <s className="nx-was" aria-label={`was $${formatAmount(price.was)}`}>${formatAmount(price.was)}</s>}${formatAmount(price.amount)}
              {price.unit && <small>{price.unit}</small>}
            </>
          )}
        </span>
        <span className="nx-price-more">What you get</span>
      </summary>
      <div className="nx-price-body">
        <ul className="nx-dots">{service.includes.map((item) => <li key={item}>{item}</li>)}</ul>
        {service.addOns && (
          <>
            <p className="t-small mt-5 font-semibold text-fg">Add-ons</p>
            <ul className="nx-dots mt-2">{service.addOns.map((item) => <li key={item}>{item}</li>)}</ul>
          </>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[0.9375rem]">
          <Link href={`/contact?service=${service.id}`} className="btn btn-primary !min-h-11" aria-label={`Request ${service.name}`}>Request</Link>
          {example && <Link href={`/examples/${example.slug}`} className="link-arrow link-line py-1">Demo · fictional brand</Link>}
        </div>
      </div>
    </details>
  )
}

function PriceGroup({ group, columns = 3, titled = true }: { group: ServiceCategory; columns?: 3 | 4; titled?: boolean }) {
  return (
    <section id={group.id} aria-labelledby={`${group.id}-title`} className="scroll-mt-28">
      <h3 id={`${group.id}-title`} className={titled ? 't-h2 mb-8' : 'sr-only'}>{group.title}</h3>
      <div className={`nx-prices nx-prices-${columns}`}>{group.services.map((service) => <PriceTile key={service.id} service={service} />)}</div>
      {group.terms && (
        <details className="nx-fine mt-5">
          <summary>Terms</summary>
          <p className="t-small mt-3 max-w-[80ch]">{group.terms}</p>
        </details>
      )}
    </section>
  )
}

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Services', path: '/services' }])} />
      <header data-theme="dark">
        <div className="wrap nx-page-hero">
          <h1 className="t-display max-w-[11ch]">What do you want made<span className="text-accent">?</span></h1>
          <div className="mt-12 md:mt-16"><SpecialtyTiles base="" /></div>
        </div>
      </header>

      {/* Design */}
      <section id={design.id} className="section scroll-mt-20" aria-labelledby="design-title">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div>
              <h2 id="design-title" className="nx-section-word">{design.word}</h2>
              <p className="t-lead mt-6 max-w-[30ch] text-fg">{design.description}</p>
            </div>
            {designProjects[0] && (
              <Link href={`/portfolio/${designProjects[0].slug}`} className="btn btn-quiet">See {designProjects[0].name}</Link>
            )}
          </div>
        </div>

        {designPosts.length > 0 && (
          <div className="mt-12 md:mt-16" aria-label="Recent design work">
            <PosterStrip items={designPosts} />
          </div>
        )}

        <div className="wrap">
          <h3 className="sr-only">What we design</h3>
          <p className="nx-bigwords mt-16 !justify-start md:mt-24">
            {designKinds.map((kind) => <span key={kind}>{kind}<span className="sr-only">, </span></span>)}
          </p>

          {designProjects.length > 0 && (
            <div className="mt-16 grid gap-3 md:mt-24 md:grid-cols-2">
              {designProjects.slice(0, 3).map((project) => <ProjectMini key={project.slug} project={project} />)}
              <Link href={`/contact?service=${design.id}`} className="nx-action min-h-[14rem]" style={{ '--card': 'var(--orange)', '--card-fg': 'var(--ink)' } as React.CSSProperties}>
                <span><strong>Complete brand identity</strong><span className="mt-2 block max-w-[34ch] font-medium">Logo, colour and typography as one system. Quoted per project.</span></span>
                <Arrow className="mb-2 h-4 w-7" />
              </Link>
            </div>
          )}

          <div className="mt-16 md:mt-24"><PriceGroup group={graphicDesign} columns={4} titled={false} /></div>
          {designProjects.length === 0 && (
            <Link href={`/contact?service=${design.id}`} className="nx-action mt-3" style={{ '--card': 'var(--orange)', '--card-fg': 'var(--ink)' } as React.CSSProperties}>
              <span><strong>Complete brand identity</strong><span className="mt-2 block font-medium">Logo, colour and typography as one system. Quoted per project.</span></span>
              <Arrow className="mb-2 h-4 w-7" />
            </Link>
          )}
        </div>
      </section>

      {/* Marketing */}
      <section id={marketing.id} data-theme="dark" className="nx-campaigns scroll-mt-20" aria-labelledby="marketing-title">
        <div className="wrap">
          <h2 id="marketing-title" className="nx-section-word">{marketing.word}</h2>
          <div className="grid-12 mt-6 items-center gap-y-12">
            <div className="col-span-4 md:col-span-5">
              <p className="t-lead max-w-[30ch] text-fg">{marketing.description}</p>
              <ul className="nx-dots mt-8 max-w-[30rem] text-fg">
                {marketing.services.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            {marketingFeed.length === 3 && (
              <div className="col-span-4 md:col-span-7">
                <div className="nx-feed" aria-hidden="true">
                  <SocialPost image={marketingFeed[1]} className="nx-feed-a" sizes="(min-width: 48rem) 18vw, 44vw" />
                  <SocialPost image={marketingFeed[0]} className="nx-feed-b" sizes="(min-width: 48rem) 20vw, 48vw" />
                  <SocialPost image={marketingFeed[2]} className="nx-feed-c" sizes="(min-width: 48rem) 18vw, 44vw" />
                </div>
              </div>
            )}
          </div>

          <div className="mt-16 md:mt-24" style={{ '--card': 'var(--ink-3)' } as React.CSSProperties}>
            <PriceGroup group={marketingServices} columns={4} titled={false} />
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href={`/contact?service=${marketing.id}`} className="btn btn-primary">Plan your marketing</Link>
            <p className="t-body">Quoted per month or per campaign. The price is fixed before we start.</p>
          </div>
        </div>
      </section>

      {/* Websites */}
      <section id={web.id} className="section scroll-mt-20 bg-bg-2" style={{ '--card': 'var(--paper)' } as React.CSSProperties} aria-labelledby="web-title">
        <div className="wrap">
          <div className="grid-12 items-end gap-y-10">
            <div className="col-span-4 md:col-span-6">
              <h2 id="web-title" className="nx-section-word">{web.word}</h2>
              <p className="t-lead mt-6 max-w-[30ch] text-fg">{web.description}</p>
            </div>
            <div className="col-span-4 md:col-span-6">
              <BrowserFrame label="bhaggoescarpalace.com">
                <Image src="/work/bhaggoes-home.jpg" alt="The Bhaggoes Car Palace website, a NextX client project" fill sizes="(min-width: 48rem) 46vw, 100vw" className="object-cover object-top" />
              </BrowserFrame>
            </div>
          </div>

          <div className="mt-16 grid gap-16 md:mt-24 md:gap-24">
            <div>
              <PriceGroup group={subscriptions} columns={4} />
            </div>
            <div id="one-off-projects" className="scroll-mt-28"><PriceGroup group={websites} columns={4} /></div>
            <PriceGroup group={webshops} />
            <div>
              <h3 className="t-h2 mb-8">Always included</h3>
              <ul className="nx-dots sm:grid-cols-2 lg:grid-cols-3">{includedEverywhere.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {/* Software */}
      <section id={software.id} data-theme="dark" className="section scroll-mt-20" aria-labelledby="software-title">
        <div className="wrap">
          <h2 id="software-title" className="nx-section-word">{software.word}</h2>
          <p className="t-lead mt-6 max-w-[30ch] text-fg">{software.description}</p>
          <p className="nx-bigwords mt-16 !justify-start md:mt-24">
            {softwareKinds.map((kind) => <span key={kind}>{kind}<span className="sr-only">, </span></span>)}
          </p>
          <div className="mt-16 grid gap-3 md:mt-24 md:grid-cols-2">
            {featuredProjects.filter((project) => project.discipline !== 'branding-design').slice(0, 2).map((project) => <ProjectMini key={project.slug} project={project} />)}
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href={`/contact?service=${software.id}`} className="btn btn-primary">Discuss your software</Link>
            <p className="t-body">Quoted per project. The price is fixed before we start.</p>
          </div>
        </div>
      </section>

      {/* Supporting */}
      <section id="more-services" className="section scroll-mt-20" aria-labelledby="supporting-title">
        <div className="wrap">
          <h2 id="supporting-title" className="t-h1 mb-10 md:mb-14">Also available</h2>
          <div className={supportingDisciplines.length > 1 ? 'grid gap-3 md:grid-cols-2' : 'grid gap-3'}>
            {supportingDisciplines.map((discipline) => (
              <Link id={discipline.id} key={discipline.id} href={`/contact?service=${discipline.id}`} className="nx-action scroll-mt-28">
                <span><strong>{discipline.word}</strong><span className="mt-2 block max-w-[34ch] text-fg-2">{discipline.description}</span></span>
                <Arrow className="mb-2 h-4 w-7" />
              </Link>
            ))}
          </div>

          <h3 className="t-h2 mb-8 mt-16 md:mt-24">Add-ons</h3>
          <div className="grid gap-3">
            {extraPackages.map((group) => (
              <details id={group.id} key={group.id} className="nx-price scroll-mt-28">
                <summary className="!flex !flex-row items-center justify-between gap-5">
                  <span><span className="t-h3 block" role="heading" aria-level={4}>{group.title}</span><span className="t-small mt-1 block">{group.line}</span></span>
                  <span className="nx-price-more !mt-0" aria-hidden="true" />
                </summary>
                <div className="nx-price-body" style={{ '--card': 'var(--paper)' } as React.CSSProperties}>
                  <div className="nx-prices nx-prices-3">{group.services.map((service) => <PriceTile key={service.id} service={service} />)}</div>
                  {group.terms && <p className="t-small mt-5 max-w-[80ch]">{group.terms}</p>}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
