'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { Arrow } from '@/components/Arrow'
import './hero-motion.css'

const Globe = dynamic(() => import('./Globe').then((module) => module.Globe), { ssr: false })

export function Hero() {
  return (
    <section
      data-theme="dark"
      aria-labelledby="hero-title"
      className="nx-hero relative isolate flex min-h-[max(36rem,100svh)] flex-col md:min-h-[max(42rem,100svh)] overflow-hidden pt-[var(--nav-h)]"
    >
      <div
        className="pointer-events-none absolute -z-10 bottom-[-52vw] right-[2vw] w-[128vw] sm:bottom-[-18vw] sm:right-[-18vw] sm:w-[96vw] lg:bottom-[-18vw] lg:right-[-14vw] lg:w-[72vw] [&_canvas]:pointer-events-auto"
        data-nx-motion="visual"
      >
        <div
          className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(237,95,15,0.2),rgba(237,95,15,0.05)_60%,transparent)]"
          aria-hidden="true"
        />
        <Globe />
      </div>

      <div className="wrap flex flex-1 flex-col justify-start pb-[58vw] pt-12 md:justify-center sm:pb-[22vw] md:pb-20 md:pt-14">
                <h1 id="hero-title" className="t-display nx-hero-title" aria-label="Design, marketing and websites.">
          <span className="block overflow-hidden pb-[0.08em]" aria-hidden="true"><span className="block" data-nx-motion="line">Design,</span></span>
          <span className="block overflow-hidden pb-[0.08em]" aria-hidden="true"><span className="block" data-nx-motion="line">marketing</span></span>
          <span className="block overflow-hidden pb-[0.08em]" aria-hidden="true"><span className="block" data-nx-motion="line">and websites<span className="text-accent">.</span></span></span>
        </h1>

        <p className="t-lead mt-7 max-w-[26rem] text-fg md:mt-9" data-nx-motion="copy">
          Graphic design, marketing, websites and software. One studio in Paramaribo that makes your brand impossible to miss.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4" data-nx-motion="action">
          <Link href="/contact" className="btn btn-primary">Start a project <Arrow /></Link>
          <Link href="/services" className="link-arrow link-line hidden py-1 sm:inline-flex">What we do <Arrow /></Link>
          <Link href="/portfolio" className="link-arrow link-line py-1">See our work <Arrow /></Link>
        </div>
      </div>

    </section>
  )
}
