'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { ProjectImage } from '@/content/projects'

const speed = 30 // pixels a second

/**
 * On a touch screen a strip is a native horizontal scroller, so a thumb moves
 * it. It drifts by itself until somebody swipes it; Play sets it going again.
 * With a mouse the CSS animation of .nx-marquee does the moving.
 */
export function useStrip() {
  const [paused, setPaused] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const strip = ref.current
    const items = strip?.firstElementChild?.children
    if (!strip || !items || paused) return
    if (!window.matchMedia('(pointer: coarse) and (prefers-reduced-motion: no-preference)').matches) return

    const [first, copy] = [items[0], items[items.length / 2]] as HTMLElement[]
    let frame = 0
    let last = 0
    let held = false
    // Kept apart from scrollLeft, which some browsers round to whole pixels.
    let position = strip.scrollLeft

    const tick = (now: number) => {
      if (!held) {
        position += (speed * Math.min(now - last, 50)) / 1000
        const lap = copy.offsetLeft - first.offsetLeft
        if (position >= lap) position -= lap
        strip.scrollLeft = position
      }
      last = now
      frame = requestAnimationFrame(tick)
    }
    const release = () => {
      held = false
      // A tap or a vertical scroll leaves the strip where it was; a swipe takes it over.
      if (Math.abs(strip.scrollLeft - position) > 4) setPaused(true)
    }
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(tick)
    })
    const listeners = new AbortController()
    const options = { passive: true, signal: listeners.signal }
    seen.observe(strip)
    strip.addEventListener('touchstart', () => (held = true), options)
    strip.addEventListener('touchend', release, options)
    strip.addEventListener('touchcancel', release, options)
    strip.addEventListener('focusin', () => setPaused(true), options)
    return () => {
      seen.disconnect()
      listeners.abort()
      cancelAnimationFrame(frame)
    }
  }, [paused])

  return { ref, paused, setPaused }
}

/**
 * Printed and social pieces in one slowly moving strip, each linking to its
 * project. Pauses on hover, on keyboard focus and with the button, and a
 * thumb can swipe it; under reduced motion it becomes a plain horizontal
 * scroller.
 */
export function PosterStrip({ items }: { items: { image: ProjectImage; href: string; project: string }[] }) {
  const { ref, paused, setPaused } = useStrip()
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
          <Image src={image.src} alt={copy ? '' : image.alt} fill sizes="(min-width: 48rem) 19vw, 11rem" className="object-cover" />
        </span>
      </Link>
    ))

  return (
    <div className="nx-posters">
      <div ref={ref} className="nx-marquee py-4 overscroll-x-contain pointer-coarse:!overflow-x-auto pointer-coarse:[scrollbar-width:none]" data-paused={paused}>
        {/* The same pace however many posts there are. */}
        <div className="nx-marquee-track pointer-coarse:!animate-none" style={{ animationDuration: `${items.length * 7.5}s` }}>
          {row(false)}
          {row(true)}
        </div>
      </div>
      <div className="wrap mt-4 flex justify-end motion-reduce:hidden">
        <button type="button" className="min-h-11 text-[0.875rem] font-semibold text-fg-2 transition-colors hover:text-fg" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>
    </div>
  )
}
