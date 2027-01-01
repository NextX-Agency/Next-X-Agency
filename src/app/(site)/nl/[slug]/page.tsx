import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/JsonLd'
import { BrowserFrame } from '@/components/work/DeviceFrames'
import { PosterFan } from '@/components/work/PosterFan'
import { ProjectMini, isPrintWork, pickMiddle } from '@/components/work/ProjectShowcase'
import { dutchPages, dutchPath, findDutchPage, type DutchPage } from '@/content/dutch-pages'
import { findProject } from '@/content/projects'
import { findService, formatAmount } from '@/content/services'
import { site, whatsappHref } from '@/content/site'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

const units: Record<string, string> = { 'per ad': 'per stuk', 'per month': 'per maand' }

export const dynamicParams = false

export function generateStaticParams() {
  return dutchPages.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = findDutchPage((await params).slug)
  if (!page) return {}
  return pageMetadata({ title: page.title, description: page.description, path: dutchPath(page), locale: 'nl_NL' })
}

function OfferTile({ offer }: { offer: DutchPage['offers'][number] }) {
  const { price } = findService(offer.service)!
  return (
    <details className="nx-price">
      <summary>
        <span className="t-h3">{offer.name}</span>
        <span className="t-small">{offer.summary}</span>
        <span className={'label' in price ? 'nx-price-amount nx-price-quote' : 'nx-price-amount'}>
          {'label' in price ? 'Op aanvraag' : (
            <>
              {price.from && <small className="!ml-0 mr-[.35em]">vanaf</small>}${formatAmount(price.amount)}
              {price.unit && <small>{units[price.unit] ?? price.unit}</small>}
            </>
          )}
        </span>
        <span className="nx-price-more">Wat je krijgt</span>
      </summary>
      <div className="nx-price-body">
        <ul className="nx-dots">{offer.includes.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
    </details>
  )
}

export default async function DutchServicePage({ params }: Props) {
  const page = findDutchPage((await params).slug)
  if (!page) notFound()
  const work = page.projects.map((slug) => findProject(slug)!)
  const [lead] = work

  const service = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: page.heading,
    description: page.description,
    inLanguage: 'nl',
    url: `${site.url}${dutchPath(page)}`,
    areaServed: { '@type': 'Country', name: site.location.country },
    provider: { '@id': `${site.url}/#organization` },
    offers: page.offers.flatMap((offer) => {
      const { price } = findService(offer.service)!
      return 'amount' in price ? [{ '@type': 'Offer', name: offer.name, price: price.amount, priceCurrency: 'USD' }] : []
    }),
  }

  return (
    <div lang="nl">
      <JsonLd data={breadcrumbLd([{ name: 'Nederlands', path: '/nl' }, { name: page.label, path: dutchPath(page) }])} />
      <JsonLd data={service} />
      <header data-theme="dark" className="overflow-hidden">
        <div className="wrap nx-page-hero grid-12 items-center gap-y-12">
          <div className="col-span-4 md:col-span-6">
            <h1 className="t-h1">{page.heading}</h1>
            <p className="t-lead max-w-[32ch] text-fg">{page.lead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <a href={whatsappHref(`Hallo NextX, ik heb een vraag over: ${page.label.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">App ons</a>
              <Link href={`/contact?service=${page.contact}`} className="link-arrow link-line">Of stuur een bericht</Link>
            </div>
          </div>
          <div className="col-span-4 md:col-span-6" aria-hidden="true">
            {isPrintWork(lead) ? (
              <PosterFan images={pickMiddle(lead.fan!, 3)} className="nx-fan-hero" priority sizes="(min-width: 48rem) 20vw, 42vw" />
            ) : (
              <BrowserFrame label={lead.host}>
                <Image src={lead.cover.src} alt="" fill priority sizes="(min-width: 48rem) 46vw, 100vw" className="object-cover object-top" />
              </BrowserFrame>
            )}
          </div>
        </div>
      </header>

      <section className="section" aria-labelledby="prijzen">
        <div className="wrap">
          <h2 id="prijzen" className="t-h1 mb-10 md:mb-14">Prijzen</h2>
          <div className={`nx-prices nx-prices-${page.offers.length === 4 ? 4 : 3}`}>
            {page.offers.map((offer) => <OfferTile key={offer.service} offer={offer} />)}
          </div>
          <p className="t-small mt-5">Alle bedragen in Amerikaanse dollar (USD).</p>
          {page.article && <Link href={page.article.href} className="link-arrow link-line mt-5">{page.article.label}</Link>}
        </div>
      </section>

      <section className="section bg-bg-2" aria-labelledby="inbegrepen">
        <div className="wrap grid-12 gap-y-10">
          <h2 id="inbegrepen" className="t-h1 col-span-4 md:col-span-5">{page.includedTitle}</h2>
          <ul className="nx-dots col-span-4 content-start sm:grid-cols-2 md:col-span-7">{page.included.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section className="section" aria-labelledby="werk">
        <div className="wrap">
          <h2 id="werk" className="t-h1 mb-10 md:mb-14">Ons werk</h2>
          <div className="grid gap-3 md:grid-cols-2">{work.map((project) => <ProjectMini key={project.slug} project={project} />)}</div>
        </div>
      </section>

      <section className="section !pt-0" aria-labelledby="vragen">
        <div className="wrap grid-12 gap-y-10">
          <h2 id="vragen" className="t-h1 col-span-4 md:col-span-5">Vragen</h2>
          <div className="col-span-4 grid gap-3 md:col-span-7">
            {page.questions.map(({ q, a }) => (
              <details key={q} className="nx-price">
                <summary className="!flex !flex-row items-center justify-between gap-5">
                  <span className="font-semibold">{q}</span>
                  <span className="nx-price-more !m-0 !p-0" aria-hidden="true" />
                </summary>
                <p className="nx-price-body t-body max-w-[60ch]">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <nav className="wrap pb-16 md:pb-24" aria-label="Andere diensten">
        <ul className="flex flex-wrap gap-x-8 gap-y-2">
          {dutchPages.filter((item) => item !== page).map((item) => (
            <li key={item.slug}><Link href={dutchPath(item)} className="link-arrow link-line py-1.5">{item.label}</Link></li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
