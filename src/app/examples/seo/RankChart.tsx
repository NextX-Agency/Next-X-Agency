'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { last, visitors, weeks, type Search } from './data'
import s from './seo.module.css'

const width = 480
const height = 220
/** Every line the scale ever needs; the ones a search does not reach fade out at the bottom. */
const rows = [1, 10, 20, 30, 40]

/** Place per week. Place 1 sits at the top, as on the result page itself. */
export function RankChart({ search }: { search: Search }) {
  const [week, setWeek] = useState(last)
  const calm = useReducedMotion()
  const max = Math.ceil(Math.max(...search.rank) / 10) * 10
  const x = (index: number) => (index / last) * width
  const y = (place: number) => ((place - 1) / (max - 1)) * height
  const place = search.rank[week]
  const guests = visitors(search, week)
  const value = `${weeks[week]}: place ${place}, ${guests} ${guests === 1 ? 'visitor' : 'visitors'} a week`

  const point = (event: PointerEvent<SVGRectElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    setWeek(Math.min(last, Math.max(0, Math.round(((event.clientX - box.left) / box.width) * (last + 1) - 0.5))))
  }
  const key = (event: KeyboardEvent) => {
    const to = { ArrowRight: week + 1, ArrowUp: week + 1, ArrowLeft: week - 1, ArrowDown: week - 1, Home: 0, End: last }[event.key]
    if (to === undefined) return
    event.preventDefault()
    setWeek(Math.min(last, Math.max(0, to)))
  }

  return (
    <figure className={s.chart}>
      <figcaption><b>{search.word}</b><span>{search.searches.toLocaleString('en-US')} searches a month</span><output>{value}</output></figcaption>
      <svg viewBox="-34 -14 560 268" tabIndex={0} role="slider" aria-label={`Place in Google for ${search.word}, week by week`} aria-valuemin={0} aria-valuemax={last} aria-valuenow={week} aria-valuetext={value} onKeyDown={key}>
        <rect className={s.glide} width={width} height={height} fill="#dff5e4" style={{ transform: `scaleY(${y(10) / height})` }} />
        {rows.map((step) => <g key={step} className={s.glide} style={{ transform: `translateY(${y(Math.min(step, max))}px)`, opacity: step > max ? 0 : 1 }}><path d={`M0 0H${width}`} stroke="#d5dad6" /><text x="-10" y="4" textAnchor="end">{step}</text></g>)}
        <text x="8" y="20" className={s.zone}>First page</text>
        <path className={s.glide} d={`M0 0V${height}`} stroke="#14241a" strokeDasharray="3 4" style={{ transform: `translateX(${x(week)}px)` }} />
        <motion.path initial={false} animate={{ d: `M${search.rank.map((step, index) => `${x(index).toFixed(1)},${y(step).toFixed(1)}`).join('L')}` }} transition={{ duration: calm ? 0 : 0.5, ease: [0.3, 0.7, 0.2, 1] }} fill="none" stroke="#0a6b35" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <circle className={s.glide} r="7.5" fill="#0a6b35" stroke="#fff" strokeWidth="3" style={{ transform: `translate(${x(week)}px, ${y(place)}px)` }} />
        <text textAnchor="middle" className={`${s.now} ${s.glide}`} style={{ transform: `translate(${x(week)}px, ${y(place) + (place < 5 ? 34 : -16)}px)` }}>{place}</text>
        <text x="0" y="248">{weeks[0]}</text><text x={width} y="248" textAnchor="end">{weeks[last]}</text>
        <rect className={s.touch} x={-width / last / 2} y="-14" width={width + width / last} height={height + 28} fill="transparent" onPointerMove={point} onPointerDown={point} />
      </svg>
    </figure>
  )
}
