'use client'

import { useState } from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { useReducedMotion } from 'framer-motion'
import 'yet-another-react-lightbox/styles.css'
import type { ProjectImage, ProjectSet } from '@/content/projects'
import { Reveal } from '@/components/Reveal'
import { cn } from '@/lib/utils'

const Lightbox = dynamic(() => import('yet-another-react-lightbox'), { ssr: false })

/**
 * The pieces of a design project, grouped by kind: a wall of posts, and
 * spreads where one large piece sits beside its line. Every piece opens in
 * one shared lightbox, so a visitor can page through the whole campaign.
 */
export function CampaignBoard({ sets }: { sets: ProjectSet[] }) {
  const [index, setIndex] = useState(-1)
  const reduced = useReducedMotion()
  const slides = sets.flatMap((set) => set.images)
  const offsets = sets.map((_, i) => sets.slice(0, i).reduce((sum, set) => sum + set.images.length, 0))

  const piece = (image: ProjectImage, at: number, sizes: string, className?: string) => (
    <figure className={cn('nx-piece', className)}>
      <button type="button" className="nx-piece-open" aria-label={`Enlarge: ${image.alt}`} onClick={() => setIndex(at)}>
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} />
        <span className="gallery-enlarge" aria-hidden="true">↗</span>
      </button>
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  )

  return (
    <div className="nx-board">
      {sets.map((set, s) => {
        const [lead, ...rest] = set.images
        const id = `set-${set.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
        return (
          <section key={set.title} className={cn('nx-board-set', `nx-board-${set.layout}`)} aria-labelledby={id}>
            {set.layout === 'posters' ? (
              <>
                <Reveal className="nx-board-head">
                  <h2 id={id} className="nx-board-title">{set.title}<span className="text-accent">.</span></h2>
                  {set.line && <p className="t-lead max-w-[36ch]">{set.line}</p>}
                </Reveal>
                {/* Rows of three or four, whichever leaves no gap in the last row. */}
                <div className="nx-wall" data-cols={set.images.length % 4 === 0 ? 4 : 3}>
                  {set.images.map((image, i) => (
                    <Reveal key={image.src} delay={(i % 4) * 0.06}>
                      {piece(image, offsets[s] + i, '(min-width: 64rem) 22vw, (min-width: 40rem) 30vw, 46vw')}
                    </Reveal>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="nx-spread">
                  <Reveal className="nx-spread-lead">
                    {piece(lead, offsets[s], '(min-width: 48rem) 62vw, 100vw')}
                  </Reveal>
                  <Reveal className="nx-spread-copy" delay={0.08}>
                    <h2 id={id} className="nx-board-title">{set.title}<span className="text-accent">.</span></h2>
                    {set.line && <p className="t-lead mt-5">{set.line}</p>}
                  </Reveal>
                </div>
                {rest.length > 0 && (
                  <div className="nx-spread-row">
                    {rest.map((image, i) => (
                      <Reveal key={image.src} delay={i * 0.06}>
                        {piece(image, offsets[s] + 1 + i, '(min-width: 48rem) 30vw, 100vw')}
                      </Reveal>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        )
      })}

      {index >= 0 && (
        <Lightbox
          open
          index={index}
          close={() => setIndex(-1)}
          slides={slides}
          controller={{ aria: true }}
          animation={reduced ? { fade: 0, swipe: 0, navigation: 0 } : undefined}
          labels={{ Close: 'Close', Next: 'Next piece', Previous: 'Previous piece' }}
        />
      )}
    </div>
  )
}
