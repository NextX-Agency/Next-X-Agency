'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { ArrowOut } from '@/components/Arrow'
import { site, whatsappHref } from '@/content/site'

/** The closing call to action. Left out on the contact page, which already is one. */
export function FooterCta() {
  const pathname = usePathname()
  if (pathname === '/contact') return null
  const nl = pathname === '/nl' || pathname.startsWith('/nl/')
  return (
    <section lang={nl ? 'nl' : undefined} className="section grid-12 items-center gap-y-12" aria-labelledby="footer-cta-title">
      <div className="col-span-4 md:col-span-6">
        <h2 id="footer-cta-title" className="t-h1 max-w-[9ch]">
          {nl ? 'Een idee?' : 'Got an idea?'}
        </h2>
        <p className="t-lead mt-6 max-w-[24ch]">{nl ? 'Antwoord binnen 24 uur, op werkdagen.' : `A reply within ${site.responseTime}, on working days.`}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link href="/contact" className="btn btn-primary">
            {nl ? 'Start een project' : 'Start a project'}
          </Link>
          <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="link-arrow link-line">
            {nl ? 'Of via WhatsApp' : 'Or on WhatsApp'}
            <ArrowOut />
          </a>
        </div>
      </div>
      {/* The plane that left "How we work" lands here. */}
      <motion.div
        data-reveal=""
        aria-hidden="true"
        className="pointer-events-none col-span-4 md:col-span-6"
        initial={{ opacity: 0, x: '-55%', y: 160, rotate: 14 }}
        whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.3, ease: [0.2, 0.7, 0.1, 1] }}
      >
        <Image src="/paper/plane.webp" alt="" width={1200} height={800} sizes="(min-width: 48rem) 46vw, 90vw" className="h-auto w-full" />
      </motion.div>
    </section>
  )
}
