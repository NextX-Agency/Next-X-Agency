'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { ProjectImage } from '@/content/projects'

const speed = 30 // pixels a second

/**
 * Moves a strip (.nx-marquee). It slows down under the pointer, on keyboard
 * focus and with the button instead of stopping dead, and runs a little faster
 * while the page scrolls past. On a touch screen the strip is a native
 * horizontal scroller: it drifts until somebody swipes it, and Play sets it
 * going again.
 */
export function useStrip() {
  const [paused, setPaused] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const strip = ref.current
    const track = strip?.firstElementChild as HTMLElement | null
    if (!strip || !track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const scroller = getComputedStyle(strip).overflowX === 'auto'
    const [first, copy] = [track.children[0], track.children[track.children.length / 2]] as HTMLElement[]
    const moving = scroller ? undefined : track.getAnimations()[0]
    strip.dataset.live = ''
    let frame = 0
    let last = 0
    let held = false
    let rate = 1
    let push = 0
    let pageY = window.scrollY
    let position = strip.scrollLeft

    const tick = (now: number) => {
      const passed = Math.min(Math.max(now - last, 1), 50)
      last = now
      // How hard the page is being scrolled, smoothed so that a flick swells and fades.
      const scrolled = Math.min(Math.abs(window.scrollY - pageY) / passed, 3)
      pageY = window.scrollY
      push += (scrolled - push) * (1 - Math.exp(-passed / 180))
      const rest = strip.matches(scroller ? '[data-paused="true"]' : '[data-paused="true"], :hover, :focus-within')
      const wanted = rest ? 0 : 1 + push
      rate += (wanted - rate) * (1 - Math.exp(-passed / 220))
      if (Math.abs(wanted - rate) < 0.01) rate = wanted

      if (moving) {
        if (Math.abs(moving.playbackRate - rate) > 0.005 || rate === 0) moving.playbackRate = rate
      } else if (held) {
        rate = 0
      } else if (rate) {
        position += (speed * rate * passed) / 1000
        const lap = copy.offsetLeft - first.offsetLeft
        if (position >= lap) position -= lap
        strip.scrollLeft = position
        // A phone scrolls in whole pixels, which shows at this pace; the rest is a shift of the track.
        track.style.transform = `translateX(${strip.scrollLeft - position}px)`
      }
      frame = requestAnimationFrame(tick)
    }
    const hold = () => {
      held = true
      position = strip.scrollLeft
    }
    const release = () => {
      held = false
      // A tap or a vertical scroll leaves the strip where it was; a swipe takes it over.
      if (Math.abs(strip.scrollLeft - position) > 4) setPaused(true)
    }
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (!entry.isIntersecting) return
      last = performance.now()
      pageY = window.scrollY
      position = strip.scrollLeft
      frame = requestAnimationFrame(tick)
    })
    const listeners = new AbortController()
    const options = { passive: true, signal: listeners.signal }
    seen.observe(strip)
    if (scroller) {
      strip.addEventListener('touchstart', hold, options)
      strip.addEventListener('touchend', release, options)
      strip.addEventListener('touchcancel', release, options)
      strip.addEventListener('focusin', () => setPaused(true), options)
    }
    return () => {
      seen.disconnect()
      listeners.abort()
      cancelAnimationFrame(frame)
      delete strip.dataset.live
      track.style.transform = ''
    }
  }, [])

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
