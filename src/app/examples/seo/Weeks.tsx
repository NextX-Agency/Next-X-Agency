'use client'

import { useMotionValueEvent, type MotionValue } from 'framer-motion'
import { useState } from 'react'
import { last, weeks } from './data'

/** The slider under the result page. While the weeks play its knob glides along; held by hand it stops at whole weeks. */
export function Weeks({ at, week, playing, place, onPick }: { at: MotionValue<number>; week: number; playing: boolean; place: number; onPick: (week: number) => void }) {
  const [now, setNow] = useState(week)
  useMotionValueEvent(at, 'change', setNow)
  return <input type="range" min="0" max={last} step={playing ? 'any' : 1} value={playing ? now : week} aria-label="Week" aria-valuetext={`${weeks[week]}, place ${place}`} onChange={(event) => onPick(Math.round(Number(event.target.value)))} />
}
