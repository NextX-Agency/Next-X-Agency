'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useInView, useMotionValueEvent, useScroll } from 'framer-motion'
import { cn } from '@/lib/utils'

/** The photos of one sheet of paper; `current` is on top. Decoration, so it is hidden from screen readers. */
export function PaperFrames({ frames, current, sizes, className }: { frames: readonly string[]; current: number; sizes: string; className?: string }) {
  return (
    <div className={cn('nx-paper', className)} aria-hidden="true">
      {frames.map((name, i) => (
        <Image key={name} src={`/paper/${name}.webp`} alt="" width={1200} height={800} sizes={sizes} className={cn(i === current && 'is-now')} />
      ))}
    </div>
  )
}

/** One sheet of paper that is folded in stop motion while it scrolls through the screen. */
export function PaperFold({ frames, className, sizes = '(min-width: 48rem) 42vw, 90vw' }: { frames: readonly string[]; className?: string; sizes?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  // From the moment it is well in view until it stands around the middle, so the finished object gets time.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'center 0.45'] })
  useMotionValueEvent(scrollYProgress, 'change', (progress) => setCurrent(Math.min(frames.length - 1, Math.floor(progress * frames.length))))
  return (
    <div ref={ref} className={className}>
      <PaperFrames frames={frames} current={current} sizes={sizes} />
    </div>
  )
}

/** The same stop motion for the top of a page, where nothing scrolls in: it plays once, by itself. */
export function PaperPlay({ frames, className, sizes = '(min-width: 48rem) 42vw, 90vw' }: { frames: readonly string[]; className?: string; sizes?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.4 })
  const [current, setCurrent] = useState(0)
  useEffect(() => {
    if (!seen || current >= frames.length - 1) return
    const timer = setTimeout(() => setCurrent(current + 1), 900)
    return () => clearTimeout(timer)
  }, [seen, current, frames.length])
  return (
    <div ref={ref} className={className}>
      <PaperFrames frames={frames} current={current} sizes={sizes} />
    </div>
  )
}
