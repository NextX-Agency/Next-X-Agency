'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { useMotionValueEvent, useScroll } from 'framer-motion'
import { PaperFrames } from '@/components/PaperFold'
import { cn } from '@/lib/utils'

/**
 * The same four steps for a brand, a website or software, told by one sheet of
 * paper: it is folded while the visitor scrolls and leaves as a plane.
 */
const steps = [
  { title: 'Talk', text: 'Tell us what you need, on WhatsApp, by email or in person.' },
  { title: 'Direction', text: 'You get a fixed scope, price and schedule before we start.' },
  { title: 'Production', text: 'We make it, you see it and say what should change.' },
  { title: 'Launch', text: 'It goes live or to the printer, and we explain how it works.' },
]

/** The folding in stop motion, with the step each photo belongs to. */
const frames = ['flat', 'corners', 'point', 'half', 'plane']
const stepOfFrame = [0, 1, 2, 2, 3]

export function Process() {
  const scene = useRef<HTMLElement>(null)
  const [frame, setFrame] = useState(0)
  const { scrollYProgress } = useScroll({ target: scene, offset: ['start start', 'end end'] })
  // One count past the last photo, at the very end, the plane flies off (.nx-fold-paper in globals.css).
  useMotionValueEvent(scrollYProgress, 'change', (progress) => setFrame(Math.floor(progress * (frames.length + 0.4))))
  const photo = Math.min(frame, frames.length - 1)
  const step = stepOfFrame[photo]

  return (
    <section ref={scene} data-theme="dark" className="nx-fold" aria-labelledby="process-title">
      <div className="nx-fold-stage">
        <div className="wrap nx-fold-grid">
          <div>
            <h2 id="process-title" className="t-h3 text-fg-2">How we work</h2>
            <ol className="nx-fold-steps">
              {steps.map(({ title, text }, i) => (
                <li key={title} className={cn(i === step && 'is-now')}>
                  <span className="t-h1 block">{title}</span>
                  <span className="nx-fold-text"><span className="t-lead">{text}</span></span>
                </li>
              ))}
            </ol>
            <Link href="/services#questions" className="btn btn-quiet">Questions and answers</Link>
          </div>
          <div className="nx-fold-paper" data-frame={frame}>
            <PaperFrames frames={frames} current={photo} sizes="(min-width: 64rem) 54vw, 92vw" className="h-full" />
          </div>
        </div>
      </div>
    </section>
  )
}
