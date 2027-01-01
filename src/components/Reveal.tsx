'use client'

import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

/**
 * The one entrance used across the site: a short rise and fade when the
 * block scrolls into view. Server and browser render the same markup; CSS
 * shows the content at once under reduced motion and without JavaScript
 * (see [data-reveal] in globals.css and the noscript rule in the root layout).
 */
export function Reveal({
  children,
  delay = 0,
  tilt = 0,
  className,
  as = 'div',
}: {
  children: ReactNode
  delay?: number
  /** Degrees it lies askew before it is put down straight, for things that are paper. */
  tilt?: number
  className?: string
  as?: 'div' | 'li' | 'section' | 'figure'
}) {
  const Tag = motion[as]

  return (
    <Tag
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y: tilt ? 56 : 24, rotate: tilt }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: tilt ? 0.95 : 0.7, delay, ease: [0.2, 0.7, 0.1, 1] }}
    >
      {children}
    </Tag>
  )
}
