'use client'

import Image from 'next/image'
import Link from 'next/link'
import { examples } from '@/content/examples'
import { useStrip } from './work/PosterStrip'

/**
 * Every concept demo in one moving strip. It pauses on hover, on keyboard
 * focus and with the button, and a thumb can swipe it; under reduced motion
 * it becomes a plain horizontal scroller.
 */
export function ConceptStrip() {
  const { ref, paused, setPaused } = useStrip()
  const items = (copy: boolean) =>
    examples.map((example) => (
      <Link
        key={`${copy}-${example.slug}`}
        href={`/examples/${example.slug}`}
        prefetch={false} // each demo brings its own fonts
        className="nx-marquee-item"
        aria-hidden={copy || undefined}
        tabIndex={copy ? -1 : undefined}
      >
        <span className="nx-marquee-media">
          <Image src={example.image} alt="" fill sizes="(min-width: 48rem) 31vw, 17rem" className="object-cover object-top" />
          <span className="nx-label">Fictional brand</span>
        </span>
        <span className="mt-3 block text-[0.9375rem] font-semibold">{example.business}</span>
      </Link>
    ))

  return (
    <div>
      <div ref={ref} className="nx-marquee overscroll-x-contain pointer-coarse:!overflow-x-auto pointer-coarse:[scrollbar-width:none]" data-paused={paused}>
        <div className="nx-marquee-track pointer-coarse:!animate-none">
          {items(false)}
          {items(true)}
        </div>
      </div>
      <div className="wrap mt-6 flex justify-end motion-reduce:hidden">
        <button type="button" className="min-h-11 text-[0.875rem] font-semibold text-fg-2 transition-colors hover:text-fg" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>
    </div>
  )
}
