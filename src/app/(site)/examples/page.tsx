import type { Metadata } from 'next'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'
import { JsonLd } from '@/components/JsonLd'
import Link from 'next/link'
import { examples } from '@/content/examples'
import { findService, formatPrice } from '@/content/services'
import { whatsappHref } from '@/content/site'
import { PaperFold } from '@/components/PaperFold'
import { ConceptBrowser } from '@/components/concepts/ConceptBrowser'
import { WhatsAppIcon } from '@/components/concepts/WantThis'

export const metadata: Metadata = pageMetadata({
  title: 'Concept Lab: website and design demos',
  description:
    'Explore interactive concept demos from NextX Agency by category: e-commerce, websites, SaaS dashboards and branding. All brands are fictional.',
  path: '/examples',
})

/** Which package each concept shows, with its price. */
const packages = Object.fromEntries(
  examples.map((example) => {
    const service = findService(example.serviceId)
    return [example.slug, service ? `${service.name}, ${formatPrice(service.price)}` : '']
  })
)

export default function ExamplesPage() {
  return (
    <div data-theme="dark" className="min-h-screen pb-[var(--section)]">
      <JsonLd data={breadcrumbLd([{ name: 'Concept Lab', path: '/examples' }])} />
      <header className="wrap nx-page-hero">
        <h1 className="t-display">Concept Lab<span className="text-accent">.</span></h1>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <p className="t-lead max-w-[34ch] text-fg">
            Every demo shows what one package gets you, built for a made-up brand. See something that fits? Tap <b className="font-semibold">I want this</b> and send it on WhatsApp.
          </p>
          <Link href="/projects" className="btn btn-quiet">Real projects</Link>
        </div>
      </header>

      <div className="wrap">
        <ConceptBrowser
          items={examples}
          packages={packages}
          priorityFirst
          headingLevel="h2"
          last={
            <>
              <div className="grid aspect-[16/10] place-items-center overflow-clip rounded-[var(--r-md)] bg-bg-2">
                <PaperFold frames={['flat', 'shop-half', 'shop']} className="w-[72%]" sizes="(min-width: 64rem) 24vw, 70vw" />
              </div>
              <h2 className="t-h3 mt-5">Your business</h2>
              <p className="t-small mt-2 max-w-[44ch]">Nothing quite right? We will design it with you.</p>
              <a
                href={whatsappHref('Hi NextX! I have an idea for a website or app and would like to talk it through.')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp mt-5"
              >
                <WhatsAppIcon />
                Message us on WhatsApp
              </a>
            </>
          }
        />
      </div>
    </div>
  )
}
