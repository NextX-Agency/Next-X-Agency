'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowOut } from '@/components/Arrow'
import { site, whatsappHref } from '@/content/site'

/** The closing call to action. Left out on the contact page, which already is one. */
export function FooterCta() {
  const pathname = usePathname()
  if (pathname === '/contact') return null
  const nl = pathname === '/nl' || pathname.startsWith('/nl/')
  return (
    <section lang={nl ? 'nl' : undefined} className="section grid-12 gap-y-10" aria-labelledby="footer-cta-title">
      <div className="col-span-4 md:col-span-7">
        <h2 id="footer-cta-title" className="t-h1 max-w-[9ch]">
          {nl ? 'Een idee?' : 'Got an idea?'}
        </h2>
      </div>
      <div className="col-span-4 flex flex-col items-start justify-end gap-5 md:col-span-4 md:col-start-9">
        <p className="t-lead max-w-[24ch]">{nl ? 'Antwoord binnen 24 uur, op werkdagen.' : `A reply within ${site.responseTime}, on working days.`}</p>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link href="/contact" className="btn btn-primary">
            {nl ? 'Start een project' : 'Start a project'}
          </Link>
          <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="link-arrow link-line">
            {nl ? 'Of via WhatsApp' : 'Or on WhatsApp'}
            <ArrowOut />
          </a>
        </div>
      </div>
    </section>
  )
}
