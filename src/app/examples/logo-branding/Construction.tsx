'use client'

import { animate, useMotionValue, useMotionValueEvent } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import s from './savana.module.css'

const steps = [
  { at: 25, title: 'The label', text: 'It starts with the round-topped label on the bag.' },
  { at: 50, title: 'The sun', text: 'Half a sun comes up inside it, as wide as half the label.' },
  { at: 75, title: 'The cup', text: 'The bowl of a cup catches it. Now the sun is also the coffee.' },
  { at: 100, title: 'The table', text: 'One line underneath, so the cup stands on something.' },
]
/** Every part starts a little before the one under it has landed, so the mark never stands still. */
const spans = [[0, 25], [16, 50], [41, 75], [71, 100]]
const part = (t: number, from: number, to: number) => {
  const p = Math.min(1, Math.max(0, (t - from) / (to - from)))
  return p * p * (3 - 2 * p)
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** The mark in its four parts. The slider puts it together; it plays once when it comes into view. */
export function Construction() {
  const at = useMotionValue(100)
  const [t, setT] = useState(100)
  /** Where the visitor holds the slider. The mark follows it with a little weight; playing by itself, the slider follows the mark. */
  const [held, setHeld] = useState<number | null>(null)
  const box = useRef<HTMLDivElement>(null)
  useMotionValueEvent(at, 'change', setT)

  const hold = (to: number) => {
    setHeld(to)
    if (calm()) at.jump(to)
    else animate(at, to, { type: 'spring', stiffness: 260, damping: 32 })
  }
  /** Takes the mark apart or together up to where this part begins, then draws the part. */
  const show = (from: number) => {
    setHeld(null)
    if (calm()) return at.jump(from + 25)
    const back = Math.abs(at.get() - from) * 0.009
    const whole = back + 1.1
    animate(at, [at.get(), from, from + 25], { duration: whole, times: [0, back / whole, 1], ease: ['easeInOut', 'easeInOut'] })
  }

  useEffect(() => {
    if (calm()) return
    // Cleared while it is still below the screen, so nobody sees the finished mark disappear.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return at.jump(0)
      if (entry.intersectionRatio < 0.45) return
      observer.disconnect()
      if (at.get() === 0) animate(at, 100, { duration: 3.4, ease: [0.35, 0, 0.5, 1] })
    }, { threshold: [0, 0.45] })
    observer.observe(box.current!)
    return () => { observer.disconnect(); at.stop() }
  }, [at])

  const [label, sun, cup, line] = spans.map(([from, to]) => part(t, from, to))
  // The pencil is ahead of the colour.
  const pencil = spans.map(([from, to]) => { const drawn = part(t, from, from + (to - from) * 0.65); return { strokeDasharray: 1, strokeDashoffset: 1 - drawn, opacity: drawn ? 1 : 0 } })
  // The drawing lines leave once the last part is in place.
  const guides = 1 - Math.max(0, (t - 92) / 8)
  const active = steps.findIndex((step) => (held ?? Math.round(t)) <= step.at)
  return (
    <section className={s.made} aria-labelledby="made">
      <div className={s.drawing} ref={box}>
        <svg viewBox="-45 -25 190 170" role="img" aria-label="The Savana mark being put together from a label, a sun, a cup and a table line">
          <defs>
            <clipPath id="above"><path d="M-45-25h190v73H-45z" /></clipPath>
            <clipPath id="inside"><path d="M0 120V50a50 50 0 0 1 100 0v70Z" /></clipPath>
          </defs>
          <g className={s.grid} style={{ opacity: 0.25 + guides * 0.75 }}>
            {[0, 26, 50, 74, 100].map((x) => <path key={x} d={`M${x}-25v170`} />)}
            {[0, 24, 48, 56, 98, 120].map((y) => <path key={y} d={`M-45 ${y}h190`} />)}
          </g>
          <path d="M0 120V50a50 50 0 0 1 100 0v70Z" fill="#17402C" style={{ transform: `translateY(${(1 - label) * 40}px) scale(${0.86 + label * 0.14})`, transformOrigin: '50px 120px', opacity: label }} />
          <g clipPath="url(#inside)">
            <g clipPath="url(#above)"><circle cx="50" cy="48" r="24" fill="#D8341F" style={{ transform: `translateY(${(1 - sun) * 30}px)`, opacity: sun ? 1 : 0 }} /></g>
            <path d="M14 56h72c0 26-15 42-36 42S14 82 14 56Z" fill="#FFE2B8" style={{ transform: `translateY(${(1 - cup) * 70}px)`, opacity: cup ? 1 : 0 }} />
            <path d="M14 106h72v5H14Z" fill="#FFE2B8" style={{ transform: `scaleX(${line})`, transformOrigin: '50px 108px' }} />
          </g>
          <g className={s.guides} style={{ opacity: guides }}>
            <circle cx="50" cy="50" r="50" pathLength="1" style={pencil[0]} />
            <circle cx="50" cy="48" r="24" pathLength="1" style={pencil[1]} />
            <ellipse cx="50" cy="56" rx="36" ry="42" pathLength="1" style={pencil[2]} />
            <path d="M-20 108.500h140" pathLength="1" style={pencil[3]} />
          </g>
        </svg>
      </div>
      <div className={s.steps}>
        <h2 id="made">Four parts, one morning</h2>
        <label>
          <span>Drag to put the mark together</span>
          <input type="range" min="0" max="100" step="1" value={held ?? Math.round(t)} aria-valuetext={steps[Math.max(0, active)].title} onChange={(event) => hold(Number(event.target.value))} />
        </label>
        <ul>
          {steps.map((step, i) => (
            <li key={step.title}><button type="button" aria-pressed={active === i} onClick={() => show(step.at - 25)}><b>{step.title}</b>{step.text}</button></li>
          ))}
        </ul>
      </div>
    </section>
  )
}
