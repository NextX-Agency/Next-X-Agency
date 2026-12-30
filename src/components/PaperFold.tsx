'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { animate, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { cn } from '@/lib/utils'
import { createPaper } from './paper-gl'

/** Follows the scroll closely, and takes the steps out of a mouse wheel. */
export const paperSpring = { stiffness: 120, damping: 26, mass: 0.6, restDelta: 0.0005 }

/**
 * One sheet of paper, folded from photo to photo. `at` says how far: 0 is the
 * first photo, 1.5 halfway between the second and the third. The photos are in
 * the page; a canvas over them draws the folding as soon as it can. Decoration,
 * so it is hidden from screen readers.
 */
export function PaperFrames({ frames, at, sizes, className }: { frames: readonly string[]; at: MotionValue<number>; sizes: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  const [current, setCurrent] = useState(0)
  const reduced = useReducedMotion()
  const near = useInView(box, { once: true, margin: '50% 0px' })
  const names = [...new Set(frames)]
  const row = frames.join()

  useMotionValueEvent(at, 'change', (value) => setCurrent(Math.min(frames.length - 1, Math.max(0, Math.round(value)))))

  useEffect(() => {
    const surface = canvas.current
    if (!near || reduced || !surface || !box.current) return
    const photos = new Map([...box.current.querySelectorAll('img')].map((photo) => [photo.dataset.paper!, photo] as const))
    let stop = () => {}
    let gone = false

    const start = () => {
      const draw = createPaper(surface, row.split(','), photos)
      if (!draw) return
      const show = () => draw(at.get())
      const sizer = new ResizeObserver(() => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2)
        surface.width = Math.round(surface.clientWidth * ratio)
        surface.height = Math.round(surface.clientHeight * ratio)
        show()
      })
      sizer.observe(surface)
      const unfollow = at.on('change', show)
      surface.addEventListener('webglcontextlost', () => setLive(false), { once: true })
      setLive(true)
      stop = () => {
        sizer.disconnect()
        unfollow()
        // A browser keeps only so many of these, so give it back at once.
        surface.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()
      }
    }
    // Without a photo there is nothing to fold: the pictures in the page stay as they are.
    Promise.all([...photos.values()].map((photo) => { photo.loading = 'eager'; return photo.decode() })).then(() => { if (!gone) start() }, () => {})
    return () => { gone = true; stop() }
  }, [near, reduced, at, row])

  return (
    <div ref={box} className={cn('nx-paper', className)} data-live={live || undefined} aria-hidden="true">
      {names.map((name) => (
        <Image key={name} data-paper={name} src={`/paper/${name}.webp`} alt="" width={1200} height={800} sizes={sizes} className={cn(name === frames[current] && 'is-now')} />
      ))}
      <canvas ref={canvas} />
    </div>
  )
}

/** One sheet of paper that is folded while it scrolls through the screen. */
export function PaperFold({ frames, className, sizes = '(min-width: 48rem) 42vw, 90vw' }: { frames: readonly string[]; className?: string; sizes?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  // From the moment it is well in view until it stands around the middle, so the finished object gets time.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'center 0.45'] })
  const at = useSpring(useTransform(scrollYProgress, [0, 1], [0, frames.length - 1]), paperSpring)
  return (
    <div ref={ref} className={className}>
      <PaperFrames frames={frames} at={at} sizes={sizes} />
    </div>
  )
}

/** The same folding for the top of a page, where nothing scrolls in: it plays once, by itself. */
export function PaperPlay({ frames, className, sizes = '(min-width: 48rem) 42vw, 90vw' }: { frames: readonly string[]; className?: string; sizes?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.4 })
  const at = useMotionValue(0)
  const folds = frames.length - 1
  useEffect(() => {
    if (!seen) return
    const play = animate(at, folds, { delay: 0.6, duration: folds * 0.85, ease: 'linear' })
    return () => play.stop()
  }, [seen, at, folds])
  return (
    <div ref={ref} className={className}>
      <PaperFrames frames={frames} at={at} sizes={sizes} />
    </div>
  )
}
