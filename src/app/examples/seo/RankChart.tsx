'use client'

import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { last, visitors, weeks, type Search } from './data'
import s from './seo.module.css'

const width = 480
const height = 220

/** Place per week. Place 1 sits at the top, as on the result page itself. */
export function RankChart({ search }: { search: Search }) {
  const [week, setWeek] = useState(last)
  const max = Math.ceil(Math.max(...search.rank) / 10) * 10
  const x = (index: number) => (index / last) * width
  const y = (place: number) => ((place - 1) / (max - 1)) * height
  const rows = [1, ...Array.from({ length: max / 10 }, (_, index) => (index + 1) * 10)]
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
        <rect width={width} height={y(10)} fill="#dff5e4" />
        {rows.map((step) => <g key={step}><path d={`M0 ${y(step)}H${width}`} stroke="#d5dad6" /><text x="-10" y={y(step) + 4} textAnchor="end">{step}</text></g>)}
        <text x="8" y="20" className={s.zone}>First page</text>
        <path d={`M${x(week)} 0V${height}`} stroke="#14241a" strokeDasharray="3 4" />
        <polyline key={search.word} className={s.trend} pathLength={1} points={search.rank.map((step, index) => `${x(index).toFixed(1)},${y(step).toFixed(1)}`).join(' ')} fill="none" stroke="#0a6b35" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(week)} cy={y(place)} r="7.5" fill="#0a6b35" stroke="#fff" strokeWidth="3" />
        <text x={x(week)} y={y(place) + (place < 5 ? 34 : -16)} textAnchor="middle" className={s.now}>{place}</text>
        <text x="0" y="248">{weeks[0]}</text><text x={width} y="248" textAnchor="end">{weeks[last]}</text>
        <rect className={s.touch} x={-width / last / 2} y="-14" width={width + width / last} height={height + 28} fill="transparent" onPointerMove={point} onPointerDown={point} />
      </svg>
    </figure>
  )
}
