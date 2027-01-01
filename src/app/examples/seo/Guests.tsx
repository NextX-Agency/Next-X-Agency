'use client'

import { useMotionValueEvent, useReducedMotion, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'
import { searches, visitors, weeks } from './data'
import s from './seo.module.css'

const plates = Math.max(...searches.flatMap((search) => weeks.map((_, week) => visitors(search, week))))

/** The guests come in one by one: the number counts along with the plates that are put on the table. */
export function Guests({ guests, children }: { guests: number; children: React.ReactNode }) {
  const [served, setServed] = useState(guests)
  const count = useSpring(guests, { stiffness: 70, damping: 18 })
  const calm = useReducedMotion()
  useMotionValueEvent(count, 'change', (now) => setServed(Math.round(now)))
  useEffect(() => { if (calm) count.jump(guests); else count.set(guests) }, [calm, count, guests])
  return (
    <>
      <p className={s.count}><b>{served}</b>{served === 1 ? 'visitor' : 'visitors'} a week from this search</p>
      {children}
      <div className={s.plates} aria-hidden="true">{Array.from({ length: plates }, (_, index) => <i key={index} data-on={index < served} />)}</div>
    </>
  )
}
