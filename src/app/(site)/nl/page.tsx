import type { Metadata } from 'next'
import Link from 'next/link'
import { Arrow } from '@/components/Arrow'
import { JsonLd } from '@/components/JsonLd'
import { dutchHome, dutchPages, dutchPath } from '@/content/dutch-pages'
import { whatsappHref } from '@/content/site'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  ...dutchHome,
  path: '/nl',
  locale: 'nl_NL',
  languages: { en: '/services', nl: '/nl' },
})

export default function DutchHomePage() {
  return (
    <div lang="nl">
      <JsonLd data={breadcrumbLd([{ name: 'Nederlands', path: '/nl' }])} />
      <header data-theme="dark">
        <div className="wrap nx-page-hero">
          <h1 className="t-h1 max-w-[16ch]">Webdesign en marketing in Suriname</h1>
          <p className="t-lead max-w-[34ch] text-fg">Eén studio in Paramaribo voor je website, je logo, je social media en je software.</p>
          <a href={whatsappHref('Hallo NextX, ik heb een vraag.')} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-8">App ons</a>
        </div>
      </header>
      <section className="section" aria-labelledby="diensten">
        <div className="wrap">
          <h2 id="diensten" className="t-h1 mb-10 md:mb-14">Diensten</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {dutchPages.map((page) => (
              <Link key={page.slug} href={dutchPath(page)} className="nx-action">
                <span><strong>{page.label}</strong><span className="mt-2 block max-w-[40ch] text-fg-2">{page.lead}</span></span>
                <Arrow className="mb-2 h-4 w-7 flex-none" />
              </Link>
            ))}
            <Link href="/projects" className="nx-action" style={{ '--card': 'var(--orange)', '--card-fg': 'var(--ink)' } as React.CSSProperties}>
              <strong>Ons werk</strong>
              <Arrow className="mb-2 h-4 w-7 flex-none" />
            </Link>
          </div>
          <Link href="/nl/blog" className="link-arrow link-line mt-10 py-1.5">Lees onze blog</Link>
        </div>
      </section>
    </div>
  )
}
