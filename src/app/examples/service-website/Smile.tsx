'use client'

import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { useId, type CSSProperties, type KeyboardEvent } from 'react'
import { toothName, type Show } from './practice'
import s from './denta.module.css'

type Tooth = { id: number; x: number; y: number; w: number; h: number; top: boolean; place: number; path: string }

/** One tooth: a narrow neck at the gum, a wide biting edge, a point on the corner tooth. */
function draw(x: number, y: number, w: number, h: number, top: boolean, corner: boolean) {
  const at = (px: number, py: number) => `${(x + w * px).toFixed(1)} ${(top ? y + h * py : y + h * (1 - py)).toFixed(1)}`
  const edge = corner ? `Q${at(0.93, 0.93)} ${at(0.64, 1.03)} Q${at(0.5, 1.08)} ${at(0.36, 1.03)} Q${at(0.07, 0.93)} ${at(0.01, 0.8)}` : `Q${at(0.98, 1)} ${at(0.84, 1)} L${at(0.16, 1)} Q${at(0.02, 1)} ${at(0.01, 0.88)}`
  return `M${at(0.09, 0.04)} Q${at(0.5, -0.13)} ${at(0.91, 0.04)} C${at(1.01, 0.3)} ${at(1, 0.6)} ${at(0.99, corner ? 0.8 : 0.88)} ${edge} C${at(0, 0.6)} ${at(-0.01, 0.3)} ${at(0.09, 0.04)}Z`
}

function row(top: boolean): Tooth[] {
  const widths = top ? [106, 84, 86, 76, 70, 74, 62] : [66, 68, 76, 78, 80]
  const heights = top ? [178, 160, 172, 146, 132, 116, 96] : [118, 116, 122, 110, 100]
  const teeth: Tooth[] = []
  for (const side of [-1, 1]) {
    let edge = 600
    widths.forEach((w, index) => {
      const x = side === 1 ? edge : edge - w
      edge += side * w
      const t = (x + w / 2 - 600) / 580
      const h = heights[index]
      const y = top ? 94 + 40 * (1 - t * t) : 404 - 175 * t * t
      const quarter = top ? (side === 1 ? 1 : 2) : side === 1 ? 4 : 3
      teeth.push({ id: quarter * 10 + index + 1, x: x + 1, y, w: w - 2, h, top, place: side * (index + 0.5), path: draw(x + 1, y, w - 2, h, top, index === 2) })
    })
  }
  return teeth.sort((a, b) => a.x - b.x)
}
const upper = row(true)
const lower = row(false)
const all = [...upper, ...lower]
const wire = upper.slice(1, -1).map((item) => ({ x: item.x + item.w / 2, y: item.y + item.h * 0.5 }))
const MOUTH = 'M20 70Q600 150 1180 70C1130 330 880 540 600 540C320 540 70 330 20 70Z'
/** What a treatment put on the teeth fades before the next one starts. */
const leave = { initial: false, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.35 } }
const CAVITY = 'M-20-6C-16-24 14-24 19-8 24 10 8 21-6 19-20 17-24 8-20-6Z'

/**
 * The practice's smile. Every treatment happens on it, and with `onPick` each
 * tooth is a choice: arrow keys move through them the way a radio group works.
 */
export function Smile({ show, tooth, onPick, open }: { show?: Show; tooth?: number; onPick?: (tooth: number) => void; open?: boolean }) {
  const id = useId()
  const target = all.find((item) => item.id === (tooth || 23))!
  const spot = target.y + target.h * (target.top ? 0.62 : 0.38)

  const move = (event: KeyboardEvent<SVGGElement>, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onPick?.(all[index].id) }
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = all[(index + step + all.length) % all.length].id
    onPick?.(next)
    event.currentTarget.parentElement?.querySelector<SVGGElement>(`[data-tooth="${next}"]`)?.focus()
  }

  return (
    <MotionConfig reducedMotion="user">
    <svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice" className={s.smile} data-show={show} data-open={open || undefined} data-pain={tooth && !show ? '' : undefined} {...(onPick ? { role: 'radiogroup', 'aria-label': 'Which tooth is it?' } : { 'aria-hidden': true })}>
      <defs>
        <clipPath id={`${id}m`}><path d={MOUTH} /></clipPath>
        <linearGradient id={`${id}u`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dcebe9" /><stop offset="0.32" stopColor="#fff" /></linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#c9dcda" /><stop offset="0.5" stopColor="#f1f8f7" /></linearGradient>
        <radialGradient id={`${id}g`} cx="0.36" cy="0.3" r="0.8"><stop offset="0" stopColor="#fff" stopOpacity="0.85" /><stop offset="0.6" stopColor="#bfeee9" stopOpacity="0.55" /><stop offset="1" stopColor="#4fb8b4" stopOpacity="0.6" /></radialGradient>
      </defs>
      <g clipPath={`url(#${id}m)`}>
        <path d={MOUTH} fill="#5a1026" />
        <ellipse cx="600" cy="500" rx="290" ry="142" fill="#d5555c" />
        <path d="M600 372v90" stroke="#b83f49" strokeWidth="7" strokeLinecap="round" />
        <path d="M0 40H1200V124Q600 236 0 124Z" fill="#ff958f" />
        <path d="M150 330Q600 690 1050 330V626H150Z" fill="#ff958f" />
        <g>
          {all.map((item, index) => (
            <g
              key={item.id}
              data-tooth={item.id}
              className={s.tooth}
              data-top={item.top}
              data-on={tooth === item.id || undefined}
              style={{ '--i': Math.abs(item.place) } as CSSProperties}
              {...(onPick && {
                role: 'radio',
                'aria-checked': tooth === item.id,
                'aria-label': toothName(item.id),
                tabIndex: tooth === item.id || (!tooth && index === 0) ? 0 : -1,
                onClick: () => onPick(item.id),
                onKeyDown: (event: KeyboardEvent<SVGGElement>) => move(event, index),
              })}
            >
              <path d={item.path} fill={`url(#${id}${item.top ? 'u' : 'l'})`} className={s.enamel} />
              <path d={item.path} fill="#e9b949" className={s.stain} />
              <path d={item.path} fill="#ff8d86" className={s.sore} />
            </g>
          ))}
        </g>
        <AnimatePresence>
        {show === 'xray' && (
          <motion.g key="xray" {...leave}><g className={s.xray} style={{ '--x': `${target.x + target.w / 2}px`, '--y': `${spot}px` } as CSSProperties}>
            <rect width="1200" height="560" fill="#03202a" />
            {all.map((item) => {
              const cx = item.x + item.w / 2
              const [neck, tip] = item.top ? [item.y + item.h * 0.55, item.y - 60] : [item.y + item.h * 0.45, item.y + item.h + 60]
              return (
                <g key={item.id}>
                  <path d={item.path} fill="#9fd6dc" fillOpacity="0.32" stroke="#c6f1f2" strokeOpacity="0.7" strokeWidth="2.5" />
                  <path d={`M${cx - 7} ${neck}Q${cx - 5} ${item.y} ${cx} ${tip}Q${cx + 5} ${item.y} ${cx + 7} ${neck}Z`} fill={item === target ? '#ff7c73' : '#03202a'} fillOpacity={item === target ? 1 : 0.55} className={item === target ? s.nerve : undefined} />
                </g>
              )
            })}
          </g></motion.g>
        )}
        {show === 'filling' && (
          <motion.g key="filling" {...leave}><g transform={`translate(${target.x + target.w / 2} ${spot})`}>
            <path d={CAVITY} fill="#4b2a20" className={s.hole} />
            <path d={CAVITY} fill="#fff" stroke="#8ee4dc" strokeWidth="4" className={s.patch} />
          </g></motion.g>
        )}
        {show === 'braces' && <motion.g key="braces" {...leave}>{wire.map((item, index) => (
          <g key={item.x} transform={`translate(${item.x} ${item.y})`}>
            <g className={s.bracket} style={{ '--i': index } as CSSProperties}>
              {wire[index + 1] && <path d={`M0 0L${wire[index + 1].x - item.x} ${wire[index + 1].y - item.y}`} stroke="#5f7f86" strokeWidth="6" />}
              <rect x="-15" y="-15" width="30" height="30" rx="7" fill="#7d9ba1" /><rect x="-15" y="-15" width="30" height="13" rx="6" fill="#b9ced1" /><rect x="-15" y="-3" width="30" height="6" fill="#ff958f" />
            </g>
          </g>
        ))}</motion.g>}
        </AnimatePresence>
      </g>
      {/* The lower lip: it slides down when the page opens, and the smile opens with it. */}
      <g className={s.lip}>
        <path d="M-400 70H20C70 330 320 540 600 540S1130 330 1180 70H1600V1200H-400Z" className={s.skin} />
        <path d="M20 70C70 330 320 540 600 540S1130 330 1180 70" fill="none" stroke="#ff958f" strokeWidth="20" strokeLinecap="round" />
      </g>
      <path d="M20 70Q600 150 1180 70" fill="none" stroke="#ff958f" strokeWidth="20" strokeLinecap="round" />
      <AnimatePresence>
      {show === 'polish' && <motion.g key="polish" {...leave}>{[[402, 172, 30], [662, 150, 44], [838, 176, 26], [548, 262, 22]].map(([x, y, r], index) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${r})`}><path className={s.spark} style={{ '--i': index } as CSSProperties} d="M0-1Q.14-.14 1 0 .14 .14 0 1-.14 .14-1 0-.14-.14 0-1Z" fill="#8ee4dc" /></g>
      ))}</motion.g>}
      {show === 'mirror' && (
        <motion.g key="mirror" initial={false} animate={{ x: 0, y: 0 }} exit={{ x: 520, y: 300 }} transition={{ duration: 0.45, ease: 'easeIn' }}><g className={s.mirror}>
          <path d="M790 300 1130 620" stroke="#04333b" strokeWidth="16" strokeLinecap="round" />
          <circle cx="730" cy="244" r="82" fill="#04333b" /><circle cx="730" cy="244" r="71" fill={`url(#${id}g)`} />
        </g></motion.g>
      )}
      </AnimatePresence>
    </svg>
    </MotionConfig>
  )
}
