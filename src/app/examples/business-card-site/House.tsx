import { useMotionValueEvent, useReducedMotion, useSpring } from 'framer-motion'
import { memo, useEffect, useRef, type CSSProperties } from 'react'
import s from './kader.module.css'

export type Look = { roof: string; walls: string; shutters: string; veranda: boolean }

/** Every step of the build, in order. The scroll position decides how far we are. */
export const STEPS = { sand: 1, floor: 2, blocks: 3, posts: 7, frame: 8, zinc: 9, paint: 14, windows: 15, garden: 16, yours: 17 }

const LEFT = 170
const RIGHT = 730
const openings = [{ from: 236, to: 316, low: 1 }, { from: 398, to: 462, low: 0 }, { from: 588, to: 668, low: 1 }]

/** One course of concrete blocks, cut around the windows and the door. */
function course(row: number) {
  const blocks: [number, number][] = []
  for (let x = LEFT - (row % 2) * 20; x < RIGHT; x += 40) {
    let from = Math.max(x, LEFT)
    let to = Math.min(x + 40, RIGHT)
    if (row < 3) for (const hole of openings) {
      if (row < hole.low || to <= hole.from || from >= hole.to) continue
      if (from < hole.from) to = hole.from
      else if (to > hole.to) from = hole.to
      else to = from
    }
    if (to - from > 1) blocks.push([from, to])
  }
  return blocks
}
const courses = [0, 1, 2, 3].map(course)
const SHEETS = 10
/** Zinc sheets run from the ridge to the eaves, so they fan out a little. */
const sheets = Array.from({ length: SHEETS }, (_, i) => {
  const ridge = (n: number) => 300 + (300 / SHEETS) * n
  const eave = (n: number) => 112 + (676 / SHEETS) * n
  const rib = (n: number) => `M${ridge(i + n)} 112L${eave(i + n)} 274`
  // Where the sheet comes from: along its own slope, from behind the ridge.
  return { from: (ridge(i + 0.5) - eave(i + 0.5)) * 0.55, shape: `M${ridge(i)} 112H${ridge(i + 1)}L${eave(i + 1)} 274H${eave(i)}Z`, ribs: rib(0.25) + rib(0.5) + rib(0.75), seam: rib(1) }
})

export const House = memo(function House({ step, look, label }: { step: number; look: Look; label: string }) {
  const svg = useRef<SVGSVGElement>(null)
  const still = useReducedMotion()
  // The build follows the steps through a damped spring, so scrolling on and turning back are one movement,
  // and a visitor who stops never leaves a block hanging in the air.
  const at = useSpring(1, { stiffness: 60, damping: 17, mass: 0.7 })
  useMotionValueEvent(at, 'change', (value) => svg.current?.style.setProperty('--at', String(value)))
  useEffect(() => {
    if (still) svg.current?.style.setProperty('--at', String(step + 1))
    else at.set(step + 1)
  }, [at, step, still])
  const part = (kind: string, from: number, i = 0) => ({ className: `${s.part} ${kind}`, style: { '--from': from, '--i': i } as CSSProperties })
  return (
    <svg ref={svg} viewBox="0 0 900 540" className={s.house} role="img" aria-label={label}>
      <path d="M-2000 452H2900V900H-2000Z" fill="#8a7355" />
      <path d="M-2000 452H2900v14H-2000Z" fill="#6f8a52" />
      <g {...part(s.fade, STEPS.garden)}><path d="M-2000 452H2900V900H-2000Z" fill="#6c8f4e" /><path d="M380 470h100l60 70H320Z" fill="#cdb591" /></g>
      <g {...part(s.gone, STEPS.paint)} stroke="#f4efe4" strokeWidth="5"><path d="M120 452v-34M780 452v-34" /><path d="M120 424H780" strokeWidth="2" strokeDasharray="10 7" stroke="#a4301d" /></g>
      <g {...part(s.heap, STEPS.sand)}><path d="M70 470 128 440H790l52 30Z" fill="#cbb084" /></g>
      <g {...part(s.pour, STEPS.floor)}><path d="M140 428H776v18H140Z" fill="#e3e7e8" /><path d="M140 440H776v6H140Z" fill="#b8c1c5" /></g>

      <g {...part(s.hoist, STEPS.frame)}>
        <path d="M112 274H788M300 112H600M300 112 112 274M600 112 788 274M206 193H694M253 152H647M400 112 338 274M500 112 562 274M450 112V274M350 112 225 274M550 112 675 274" stroke="#a9713f" strokeWidth="9" strokeLinecap="round" fill="none" />
      </g>

      <path d="M170 268H730V428H170Z" fill="#273034" {...part(s.fade, STEPS.blocks + 3)} />
      {courses.map((blocks, row) => (
        <g key={row}>
          {blocks.map(([from, to], i) => (
            <g key={from} {...part(s.block, STEPS.blocks + row, i)}>
              <rect x={from + 1} y={389 - row * 40} width={to - from - 2} height="38" fill={(i + row) % 3 ? '#a3adb1' : '#98a3a8'} />
            </g>
          ))}
        </g>
      ))}
      <g {...part(s.paint, STEPS.paint)}>
        <path fillRule="evenodd" d="M170 268H730V428H170ZM236 308V388H316V308ZM398 308V428H462V308ZM588 308V388H668V308Z" fill={look.walls} />
        <path fillRule="evenodd" d="M170 268H730V290H170Z" fill="#000" opacity="0.16" />
        <path d="M170 410H398v18H170ZM462 410H730v18H462Z" fill="#59676d" />
      </g>
      {[236, 588].map((x, i) => (
        <g key={x} {...part(s.window, STEPS.windows, i)}>
          <path d={`M${x} 308h80v80h-80Z`} fill="#fff" /><path d={`M${x + 6} 314h31v68h-31ZM${x + 43} 314h31v68h-31Z`} fill="#8dc3d4" /><path d={`M${x + 6} 382l31-40v40ZM${x + 43} 382l31-40v40Z`} fill="#b9dfe8" />
          {[[x - 38, x - 1], [x + 82, x + 81]].map(([at, hinge]) => <g key={at} className={s.shutter} style={{ transformOrigin: `${hinge}px 0` }}><path d={`M${at} 304h36v88h-36Z`} fill={look.shutters} /><path d={`M${at + 6} 316h24M${at + 6} 328h24M${at + 6} 340h24M${at + 6} 352h24M${at + 6} 364h24M${at + 6} 376h24`} stroke="#000" strokeOpacity="0.28" strokeWidth="4" /></g>)}
        </g>
      ))}
      <g {...part(s.window, STEPS.windows, 2)}>
        <path d="M398 304h64v124h-64Z" fill="#fff" /><path d="M404 310h52v118h-52Z" fill={look.shutters} /><path d="M411 320h38v40h-38ZM411 370h38v46h-38Z" fill="#000" opacity="0.2" /><circle cx="448" cy="368" r="3.500" fill="#f0c65a" />
      </g>

      <g data-on={look.veranda} className={s.veranda}>
        <g {...part(s.posts, STEPS.posts)}>
          <path d="M514 268h10v160h-10ZM622 268h10v160h-10ZM734 268h12v160h-12ZM746 268" fill={step >= STEPS.paint ? '#fff' : '#a9713f'} />
          <path d="M524 384h98M632 384h102M524 422h98M632 422h102M524 386l98 34M622 386l-98 34M632 386l102 34M734 386l-102 34" stroke={step >= STEPS.paint ? '#fff' : '#a9713f'} strokeWidth="5" fill="none" />
        </g>
      </g>

      {sheets.map((sheet, i) => (
        <g key={sheet.shape} {...part(s.zinc, STEPS.zinc + Math.floor(i / 2), i % 2)}>
          <g style={{ '--x': `${sheet.from}px` } as CSSProperties}>
            <path d={sheet.shape} fill={look.roof} stroke={look.roof} />
            <path d={sheet.ribs} stroke="#fff" strokeOpacity="0.2" strokeWidth="3" />
            <path d={sheet.seam} stroke="#000" strokeOpacity="0.28" strokeWidth="3" />
          </g>
        </g>
      ))}
      <g {...part(s.cap, STEPS.zinc + 5)}><path d="M106 270H794v13H106Z" fill={look.roof} /><path d="M106 270H794v13H106Z" fill="#000" opacity="0.3" /><path d="M294 106H606v11H294Z" fill={look.roof} /><path d="M294 106H606v11H294Z" fill="#fff" opacity="0.18" /></g>

      <g {...part(s.grow, STEPS.garden)}>
        <path d="M58 462c-26-50-20-96 4-130 4 34 6 58 2 88 8-30 24-48 46-58-6 36-22 70-40 100Z" fill="#2f6e46" /><path d="M96 366c4-16 14-26 28-30-2 16-12 28-28 30ZM60 336c-4-14 0-28 10-38 6 14 2 30-10 38Z" fill="#e0483a" />
      </g>
      <g {...part(s.grow, STEPS.garden, 1)}>
        <path d="M838 470C846 380 842 300 826 214l14-2c18 88 22 168 16 258Z" fill="#8a6a48" />
        <path d="M832 214c-34-34-78-34-108-6 36-6 74-4 108 6Zm0 0c-20-44-60-64-96-56 36 10 68 28 96 56Zm0 0c4-46 40-74 78-72-30 14-58 40-78 72Zm0 0c30-26 72-24 98 6-34-10-66-12-98-6Zm0 0c26-6 54 14 62 46-20-22-40-36-62-46Zm0 0c-26 0-50 20-56 52 18-24 36-42 56-52Z" fill="#3b7f4f" />
      </g>
    </svg>
  )
})
