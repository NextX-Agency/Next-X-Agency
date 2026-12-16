'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { animate, motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform, wrap, type MotionValue } from 'framer-motion'
import type { Project } from '@/content/projects'
import { canvasColumns, canvasPieces, type CanvasPiece } from './canvasLayout'

const COLS = 8
// shortcut: two copies down and three across cover screens up to about 1900px tall and 4000px wide; add copies if larger ones matter.
const DOWN = [0, 1]
const ACROSS = [0, 1, 2]
const narrow = '(max-width: 47.99rem)'

/** One column, stacked twice and wrapped at its own height, so it never runs out. */
function Column({ pieces, y, shift }: { pieces: CanvasPiece[]; y: MotionValue<number>; shift: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const wrapped = useTransform(y, (value) => {
    const period = (ref.current?.offsetHeight ?? 0) / DOWN.length
    return period ? wrap(-period, 0, value) : 0
  })
  return (
    <motion.div ref={ref} className="nx-canvas-col" style={{ y: wrapped, ...({ '--shift': shift } as React.CSSProperties) }}>
      {DOWN.map((copy) => pieces.map(({ project, image }) => (
        <Link
          key={`${copy}-${image.src}`}
          href={`/portfolio/${project.slug}`}
          className="nx-canvas-piece"
          tabIndex={-1}
          draggable={false}
          style={{ aspectRatio: `${image.width} / ${image.height}` }}
        >
          <Image src={image.src} alt="" fill sizes="(min-width: 48rem) 15rem, 9.5rem" draggable={false} className="object-cover object-top" />
          <span className="nx-label">{project.name}</span>
        </Link>
      )))}
    </motion.div>
  )
}

/**
 * The graphic design work on a board without edges: drag it any way and the
 * same pieces come round again. Phones move sideways only, so a vertical swipe
 * still scrolls the page. The pieces are a second way into the projects listed
 * on the Projects page, so they stay out of the tab order and away from screen
 * readers, and the board itself takes the arrow keys.
 */
export function WorkCanvas({ projects }: { projects: Project[] }) {
  const board = useRef<HTMLDivElement>(null)
  const dragged = useRef(false)
  const held = useRef(false)
  const [moved, setMoved] = useState(false)
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const wrappedX = useTransform(x, (value) => {
    const period = (board.current?.offsetWidth ?? 0) / ACROSS.length
    return period ? wrap(-period, 0, value) : 0
  })

  // Left alone, the board drifts slowly, which shows it has no end.
  useAnimationFrame((_, delta) => {
    if (reduced || held.current) return
    x.set(x.get() - delta * 0.012)
    y.set(y.get() - delta * 0.007)
  })

  const pieces = canvasPieces(projects)
  const columns = canvasColumns(pieces, pieces.map(({ image }) => image.height / image.width), COLS)

  const nudge = (value: MotionValue<number>, by: number) => {
    animate(value, value.get() + by, reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 32 })
    setMoved(true)
  }
  const keys: Record<string, [value: MotionValue<number>, by: number]> = { ArrowLeft: [x, 260], ArrowRight: [x, -260], ArrowUp: [y, 220], ArrowDown: [y, -220] }

  return (
    <motion.div
      className="nx-canvas"
      role="group"
      tabIndex={0}
      aria-label="Board with our graphic design work. Use the arrow keys to move it. The same projects are listed under Projects."
      onKeyDown={(event) => {
        const move = keys[event.key]
        if (!move) return
        event.preventDefault()
        nudge(...move)
      }}
      onPointerDownCapture={() => { dragged.current = false; held.current = true; x.stop(); y.stop() }}
      onPointerUp={() => { held.current = false }}
      onPointerCancel={() => { held.current = false }}
      onPointerLeave={() => { held.current = false }}
      onPanStart={() => { dragged.current = true; setMoved(true) }}
      onPan={(_, info) => {
        x.set(x.get() + info.delta.x)
        if (!window.matchMedia(narrow).matches) y.set(y.get() + info.delta.y)
      }}
      onPanEnd={(_, info) => {
        if (reduced) return
        animate(x, x.get(), { type: 'inertia', velocity: info.velocity.x, power: 0.5, timeConstant: 320 })
        if (!window.matchMedia(narrow).matches) animate(y, y.get(), { type: 'inertia', velocity: info.velocity.y, power: 0.5, timeConstant: 320 })
      }}
      // A drag that ends over a piece must not open it.
      onClickCapture={(event) => { if (dragged.current) { event.preventDefault(); event.stopPropagation(); dragged.current = false } }}
    >
      <motion.div ref={board} className="nx-canvas-board" style={{ x: wrappedX }} aria-hidden="true">
        {ACROSS.map((copy) => columns.map((column, i) => (
          <Column key={`${copy}-${i}`} pieces={column} y={y} shift={(i * 0.37) % 1} />
        )))}
      </motion.div>
      <p className="nx-canvas-hint" data-gone={moved || undefined} aria-hidden="true">Drag to look around</p>
    </motion.div>
  )
}
