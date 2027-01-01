'use client'

import { animate, motion, useMotionValue } from 'framer-motion'
import type { PointerEvent } from 'react'
import { SavanaMark } from '../_components/SavanaMark'
import s from './savana.module.css'

/** The sign over the street. It hangs on two ropes, so whoever touches it sets it swinging, in the direction they push. */
export function Sign() {
  const angle = useMotionValue(0)
  const push = (event: PointerEvent<HTMLDivElement>) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    // A tap does not move: then the side that is touched decides.
    const right = (event.movementX || box.left + box.width / 2 - event.clientX) > 0
    animate(angle, 0, { type: 'spring', stiffness: 13, damping: 1.7, velocity: Math.max(-20, Math.min(20, angle.getVelocity() + (right ? -16 : 16))) })
  }
  return <motion.div className={s.sign} style={{ rotate: angle }} onPointerEnter={push}><i /><i /><div><SavanaMark /><b>Savana</b><span>Coffee, roasted here</span></div></motion.div>
}
