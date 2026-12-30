'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { PaperFrames, paperSpring } from '@/components/PaperFold'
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

/** The photos the sheet folds through, with the step each one belongs to. */
const frames = ['flat', 'corners', 'point', 'half', 'plane']
const stepOfFrame = [0, 1, 2, 2, 3]
const last = frames.length - 1

/** The flight, over the end of the scroll: the plane drops back a little, then climbs out of the corner. */
const flight = [0.82, 0.86, 0.93, 1]

export function Process() {
  const scene = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const { scrollYProgress } = useScroll({ target: scene, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, paperSpring)
  const at = useTransform(progress, [0.04, 0.76], [0, last])
  const x = useTransform(progress, flight, ['0vw', '-3vw', '14vw', '85vw'])
  const y = useTransform(progress, flight, ['0svh', '2.5svh', '-9svh', '-95svh'])
  const rotate = useTransform(progress, flight, [0, 5, -4, -16])
  const scale = useTransform(progress, flight, [1, 0.98, 1.06, 1.25])
  useMotionValueEvent(at, 'change', (value) => setStep(stepOfFrame[Math.round(value)]))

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
          <motion.div className="nx-fold-paper" style={{ x, y, rotate, scale }}>
            <PaperFrames frames={frames} at={at} sizes="(min-width: 64rem) 54vw, 92vw" className="h-full" />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
