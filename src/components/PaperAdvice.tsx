'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { animate, useMotionValue, useReducedMotion } from 'framer-motion'
import { PaperFrames } from '@/components/PaperFold'
import { advice } from '@/content/advice'
import { allServices, formatPrice } from '@/content/services'
import { cn } from '@/lib/utils'

/** Open one way and the other, as you count with a paper fortune teller, and it stops open. */
const frames = ['teller-closed', 'teller-wide', 'teller-closed', 'teller-tall', 'teller-closed', 'teller-wide']
const last = frames.length - 1

/** The schoolyard fortune teller, but with real advice: tap the problem, get the service that solves it. */
export function PaperAdvice() {
  const reduced = useReducedMotion()
  const [chosen, setChosen] = useState<number | null>(null)
  const [shuffling, setShuffling] = useState(false)
  const at = useMotionValue(0)
  const answerRef = useRef<HTMLDivElement>(null)

  useEffect(() => () => at.stop(), [at])

  // On a phone the answer lands below the questions, so bring it up once the paper has stopped.
  useEffect(() => {
    if (chosen !== null && !shuffling) answerRef.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' })
  }, [chosen, shuffling, reduced])

  const ask = (index: number) => {
    setChosen(index)
    if (reduced) return
    setShuffling(true)
    // It stands open after an answer, which is also how the second photo has it.
    if (at.get() === last) at.set(1)
    animate(at, last, { duration: 1.3, ease: [0.3, 0, 0.3, 1], onComplete: () => setShuffling(false) })
  }

  const answer = chosen === null ? null : advice[chosen]
  const service = answer && allServices.find((item) => item.id === answer.service)

  return (
    <section aria-labelledby="advice-title" className="grid-12 items-start gap-y-8 pb-[var(--section)]">
      <div className="col-span-4 md:col-span-6">
        <h2 id="advice-title" className="t-h1">Not sure? Ask the paper</h2>
        <p className="t-lead mt-5">What bothers you most right now?</p>
        <div className="nx-chips mt-7">
          {advice.map((item, index) => (
            <button key={item.problem} type="button" aria-pressed={chosen === index} onClick={() => ask(index)} className={cn('nx-chip', chosen === index && 'is-active')}>
              {chosen === index && <span className="nx-chip-bg" aria-hidden="true" />}
              <span className="relative">{item.problem}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="col-span-4 md:col-span-6">
        <PaperFrames frames={frames} at={at} sizes="(min-width: 48rem) 30rem, 80vw" className="mx-auto max-w-[17rem] md:max-w-[27rem]" />
        {/* Room for the longest answer is kept beside the questions, so the page below does not jump. */}
        <div ref={answerRef} className="mx-auto mt-4 max-w-[27rem] scroll-mb-28 text-center md:min-h-[19rem]" aria-live="polite">
          {answer && service && !shuffling && (
            <div className="nx-advice">
              <p className="t-h2">{service.name}</p>
              <p className="mt-2 text-[1.125rem] font-semibold text-accent-text">{formatPrice(service.price)}</p>
              <p className="t-body mt-3">{answer.why}</p>
              <p className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
                <Link href={`/contact?service=${service.id}#form-title`} className="btn btn-primary">Ask for this</Link>
                <a href={`#${answer.section}`} className="link-arrow link-line">See what you get</a>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
