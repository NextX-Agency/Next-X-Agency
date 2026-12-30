'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { animate, cancelFrame, frame, motion, useMotionValue, useReducedMotion, wrap, type MotionValue } from 'framer-motion'
import type { Project } from '@/content/projects'
import { canvasColumns, canvasPieces, type CanvasPiece } from './canvasLayout'

const COLS = 8
// shortcut: two copies down and three across cover screens up to about 1900px tall and 4000px wide; add copies if larger ones matter.
const DOWN = [0, 1]
// One set of columns is 2080px at its widest, so only a wider screen needs a third.
const WIDE = '(min-width: 2080px)'

const byMouse = (event: Event) => (event as PointerEvent).pointerType === 'mouse'

/** Keeps an offset within one period, from 0 down, so the first copy is the one in view at rest. */
const loop = (value: number, period: number) => (period ? -wrap(0, period, -value) : 0)

/** One column, stacked twice; the board wraps it at its own height, so it never runs out. */
function Column({ pieces, shift, first }: { pieces: CanvasPiece[]; shift: number; first: boolean }) {
  return (
    <div className="nx-canvas-col" style={{ '--shift': shift } as React.CSSProperties}>
      {DOWN.map((copy) => pieces.map(({ project, image }) => (
        <Link
          key={`${copy}-${image.src}`}
          href={`/portfolio/${project.slug}`}
          className="nx-canvas-piece"
          tabIndex={-1}
          // The copies lead to the same pages, so only the first set prefetches them.
          prefetch={first && copy === 0 ? null : false}
          draggable={false}
          style={{ aspectRatio: `${image.width} / ${image.height}` }}
        >
          <Image src={image.src} alt={first && copy === 0 ? image.alt : ''} fill sizes="(min-width: 48rem) 15rem, 9.5rem" draggable={false} className="object-cover object-top" />
          <span className="nx-label">{project.name}</span>
        </Link>
      )))}
    </div>
  )
}

/**
 * The graphic design work on a board without edges: drag it any way and the
 * same pieces come round again. Fingers move it sideways only, on phones and
 * tablets, so a vertical swipe still scrolls the page. The pieces are a second way into the projects listed
 * on the Projects page, so they stay out of the tab order and away from screen
 * readers, and the board itself takes the arrow keys.
 */
export function WorkCanvas({ projects }: { projects: Project[] }) {
  const board = useRef<HTMLDivElement>(null)
  const dragged = useRef(false)
  const held = useRef(false)
  const [moved, setMoved] = useState(false)
  const [across, setAcross] = useState([0, 1])
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  useEffect(() => {
    const wide = window.matchMedia(WIDE)
    const fit = () => setAcross(wide.matches ? [0, 1, 2] : [0, 1])
    fit()
    wide.addEventListener('change', fit)
    return () => wide.removeEventListener('change', fit)
  }, [])

  useEffect(() => {
    const row = board.current
    if (!row) return
    const columns = Array.from(row.children) as HTMLElement[]
    let width = 0
    let heights: number[] = []
    // Written straight to the elements: motion would also rewrite --shift every frame, which restyles every piece in the column.
    const placeRow = () => { row.style.transform = `translate3d(${loop(x.get(), width / across.length)}px, 0, 0)` }
    const placeColumns = () => columns.forEach((column, i) => {
      column.style.transform = `translate3d(0, ${loop(y.get(), (heights[i] ?? 0) / DOWN.length)}px, 0)`
    })

    // Column width and gap set every height as well, so the row's own size is the only one to watch.
    const sizes = new ResizeObserver(() => {
      width = row.offsetWidth
      heights = columns.map((column) => column.offsetHeight)
      placeRow()
      placeColumns()
    })
    sizes.observe(row)
    const stopX = x.on('change', placeRow)
    const stopY = y.on('change', placeColumns)

    // Left alone, the row drifts slowly sideways, which shows the board has no end. Browsers stop frames in a hidden tab; off screen we stop them here.
    const touch = window.matchMedia('(hover: none)').matches
    const drift = ({ delta }: { delta: number }) => {
      if (held.current || x.isAnimating()) return
      x.set(x.get() - delta * 0.012)
      // Fingers cannot move it down, so there the board brings the lower pieces up by itself.
      if (touch) y.set(y.get() - delta * 0.012)
    }
    const onScreen = new IntersectionObserver((entries) => {
      cancelFrame(drift)
      if (entries[entries.length - 1].isIntersecting && !reduced) frame.update(drift, true)
    })
    onScreen.observe(row.parentElement!)

    return () => {
      sizes.disconnect()
      onScreen.disconnect()
      cancelFrame(drift)
      stopX()
      stopY()
    }
  }, [x, y, reduced, across])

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
      onPan={(event, info) => {
        x.set(x.get() + info.delta.x)
        if (byMouse(event)) y.set(y.get() + info.delta.y)
      }}
      onPanEnd={(event, info) => {
        if (reduced) return
        animate(x, x.get(), { type: 'inertia', velocity: info.velocity.x, power: 0.5, timeConstant: 320 })
        if (byMouse(event)) animate(y, y.get(), { type: 'inertia', velocity: info.velocity.y, power: 0.5, timeConstant: 320 })
      }}
      // A drag that ends over a piece must not open it.
      onClickCapture={(event) => { if (dragged.current) { event.preventDefault(); event.stopPropagation(); dragged.current = false } }}
    >
      <div ref={board} className="nx-canvas-board" aria-hidden="true">
        {across.map((copy) => columns.map((column, i) => (
          <Column key={`${copy}-${i}`} pieces={column} shift={(i * 0.37) % 1} first={copy === 0} />
        )))}
      </div>
      <p className="nx-canvas-hint" data-gone={moved || undefined} aria-hidden="true">Drag around, tap to open</p>
    </motion.div>
  )
}
