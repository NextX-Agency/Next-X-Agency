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
        // It dips under its landing place and levels out: across and up at their own pace, so the path is a curve.
        initial={{ opacity: 0, x: '-70%', y: '-18%', rotate: 16 }}
        whileInView={{ opacity: 1, x: '0%', y: ['-18%', '9%', '0%'], rotate: [16, -5, 0] }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: 1.7,
          ease: [0.2, 0.7, 0.1, 1],
          opacity: { duration: 0.35 },
          y: { duration: 1.7, times: [0, 0.42, 1], ease: 'easeInOut' },
          rotate: { duration: 1.7, times: [0, 0.42, 1], ease: 'easeInOut' },
        }}
      >
        <Image src="/paper/plane.webp" alt="" width={1200} height={800} sizes="(min-width: 48rem) 46vw, 90vw" className="h-auto w-full" />
      </motion.div>
    </section>
  )
}
