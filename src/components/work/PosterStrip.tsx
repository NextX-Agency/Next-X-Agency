'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { ProjectImage } from '@/content/projects'

/**
 * Printed and social pieces in one slowly moving strip, each linking to its
 * project. Pauses on hover, on keyboard focus and with the button; under
 * reduced motion it becomes a plain horizontal scroller.
 */
export function PosterStrip({ items }: { items: { image: ProjectImage; href: string; project: string }[] }) {
  const [paused, setPaused] = useState(false)
  const row = (copy: boolean) =>
    items.map(({ image, href, project }) => (
      <Link
        key={`${copy}-${image.src}`}
        href={href}
        className={copy ? 'nx-marquee-item nx-marquee-copy' : 'nx-marquee-item'}
        aria-label={`${image.caption ?? image.alt}, from ${project}`}
        aria-hidden={copy || undefined}
        tabIndex={copy ? -1 : undefined}
      >
        <span className="nx-marquee-media">
          <Image src={image.src} alt="" fill sizes="(min-width: 48rem) 19vw, 11rem" className="object-cover" />
        </span>
      </Link>
    ))

  return (
    <div className="nx-posters">
      <div className="nx-marquee py-4" data-paused={paused}>
        {/* The same pace however many posts there are. */}
        <div className="nx-marquee-track" style={{ animationDuration: `${items.length * 7.5}s` }}>
          {row(false)}
          {row(true)}
        </div>
      </div>
      <div className="wrap mt-4 flex justify-end motion-reduce:hidden">
        <button type="button" className="min-h-11 text-[0.875rem] font-semibold text-fg-2 transition-colors hover:text-fg" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          Pause posts
        </button>
      </div>
    </div>
  )
}
