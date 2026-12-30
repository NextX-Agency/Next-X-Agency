'use client'

import { useEffect, useRef, useState } from 'react'
import s from './savana.module.css'

const steps = [
  { at: 25, title: 'The label', text: 'It starts with the round-topped label on the bag.' },
  { at: 50, title: 'The sun', text: 'Half a sun comes up inside it, as wide as half the label.' },
  { at: 75, title: 'The cup', text: 'The bowl of a cup catches it. Now the sun is also the coffee.' },
  { at: 100, title: 'The table', text: 'One line underneath, so the cup stands on something.' },
]
const part = (t: number, from: number) => {
  const p = Math.min(1, Math.max(0, (t - from) / 25))
  return 1 - (1 - p) ** 3
}

/** The mark in its four parts. The slider puts it together; it plays once when it comes into view. */
export function Construction() {
  const [t, setT] = useState(100)
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef(0)

  const play = (from: number, to: number) => {
    cancelAnimationFrame(frame.current)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setT(to)
    const start = performance.now()
    const length = Math.abs(to - from) * 34
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / length)
      setT(from + (to - from) * p)
      if (p < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      play(0, 100)
    }, { threshold: 0.45 })
    observer.observe(box.current!)
    return () => { observer.disconnect(); cancelAnimationFrame(frame.current) }
  }, [])

  const [label, sun, cup, line] = [0, 25, 50, 75].map((from) => part(t, from))
  // The drawing lines leave once the last part is in place.
  const guides = 1 - Math.max(0, (t - 92) / 8)
  const active = steps.findIndex((step) => t <= step.at)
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
            <circle cx="50" cy="50" r="50" style={{ opacity: label }} />
            <circle cx="50" cy="48" r="24" style={{ opacity: sun }} />
            <ellipse cx="50" cy="56" rx="36" ry="42" style={{ opacity: cup }} />
            <path d="M-20 108.500h140" style={{ opacity: line }} />
          </g>
        </svg>
      </div>
      <div className={s.steps}>
        <h2 id="made">Four parts, one morning</h2>
        <label>
          <span>Drag to put the mark together</span>
          <input type="range" min="0" max="100" step="1" value={Math.round(t)} aria-valuetext={steps[Math.max(0, active)].title} onChange={(event) => { cancelAnimationFrame(frame.current); setT(Number(event.target.value)) }} />
        </label>
        <ul>
          {steps.map((step, i) => (
            <li key={step.title}><button type="button" aria-pressed={active === i} onClick={() => play(step.at - 25, step.at)}><b>{step.title}</b>{step.text}</button></li>
          ))}
        </ul>
      </div>
    </section>
  )
}
