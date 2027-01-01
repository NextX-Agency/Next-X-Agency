'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { SavanaMark } from '../_components/SavanaMark'
import s from './vibe.module.css'

/** One more piece from each project, drawn instead of photographed. */
export function Piece({ id }: { id: string }) {
  if (id === 'tropica') return <Cartons />
  if (id === 'nanga') return <Beat />
  if (id === 'mara') return <Contents />
  if (id === 'open-house') return <Doors />
  return <Roasts />
}

const fruit = [['Mango', '#ff8a1f', '#ffc928', '#0b7a4b'], ['Markusa', '#4a2a73', '#ffb400', '#0b7a4b'], ['Guave', '#ff7fae', '#ffd3df', '#d72e63'], ['Birambi', '#0c8f5a', '#c9e265', '#ffc928'], ['Zuurzak', '#f3efdf', '#0c5f41', '#2a1a16'], ['Awara', '#d9381e', '#ff9d2e', '#5b1a10']]
/** Every circle runs on into the next carton, so six in a row make one picture. */
function Cartons() {
  return (
    <figure className={s.cartons}>
      <svg viewBox="0 0 1200 470" role="img" aria-label="Six juice cartons that form one picture when they stand next to each other">
        {fruit.map(([name, pack], i) => {
          const x = i * 200
          return (
            <g key={name} className={s.carton} style={{ '--i': i } as CSSProperties}>
              <clipPath id={`carton${i}`}><path d={`M${x + 8} 70l22-34h140l22 34v390H${x + 8}Z`} /></clipPath>
              <g clipPath={`url(#carton${i})`}>
                <path d={`M${x} 0h200v470h-200Z`} fill={pack} />
                {fruit.map(([other, , inner, stone], n) => <g key={other}><circle cx={n * 200 + (n % 2 ? 200 : 0)} cy={n % 2 ? 370 : 250} r="118" fill={inner} /><circle cx={n * 200 + (n % 2 ? 200 : 0)} cy={n % 2 ? 370 : 250} r="46" fill={stone} /></g>)}
                <path d={`M${x} 0h200v70h-200Z`} fill="#000" opacity="0.14" />
                <text x={x + 100} y="118" textAnchor="middle" fontSize="33" fontWeight="700" letterSpacing="-1" fill={i === 4 ? '#0c5f41' : '#fff'}>{name}</text>
              </g>
              <rect x={x + 74} y="6" width="52" height="34" rx="6" fill="#fff" />
            </g>
          )
        })}
      </svg>
    </figure>
  )
}

const drums = [['Apinti', 420, '#ff5a2e'], ['Tumao', 240, '#ffffff'], ['Agida', 95, '#ffc400']] as const
const FIRST = ['10010010', '01001001', '10000100']
/** The Nanga poster is made from a beat. Tap one, hear it and see the poster change. */
function Beat() {
  const [rows, setRows] = useState(() => FIRST.map((row) => [...row].map((hit) => hit === '1')))
  const [now, setNow] = useState(-1)
  const audio = useRef<AudioContext | null>(null)
  const playing = now >= 0
  /** The beat that sounds at this moment. */
  const sounding = playing ? (now + 7) % 8 : -1

  const strike = (drum: number) => {
    const context = (audio.current ??= new AudioContext())
    const tone = context.createOscillator()
    const volume = context.createGain()
    const start = context.currentTime
    tone.frequency.setValueAtTime(drums[drum][1], start)
    tone.frequency.exponentialRampToValueAtTime(drums[drum][1] * 0.55, start + 0.16)
    volume.gain.setValueAtTime(0.35, start)
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.26)
    tone.connect(volume).connect(context.destination)
    tone.start(start)
    tone.stop(start + 0.28)
  }
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      rows.forEach((row, drum) => row[now] && strike(drum))
      setNow((now + 1) % 8)
    }, 190)
    return () => clearTimeout(timer)
  }, [now, playing, rows])
  useEffect(() => () => { audio.current?.close() }, [])

  return (
    <div className={s.beat}>
      <div>
        <h2>Play your own poster</h2>
        <p>Every group got its own beat. Tap the squares, press play and see which poster comes out.</p>
        {rows.map((row, drum) => (
          <div key={drums[drum][0]} className={s.steps} role="group" aria-label={drums[drum][0]}>
            <span>{drums[drum][0]}</span>
            {row.map((hit, i) => <button key={i} type="button" aria-label={`${drums[drum][0]}, beat ${i + 1}`} aria-pressed={hit} data-now={sounding === i ? '' : undefined} style={{ '--c': drums[drum][2] } as CSSProperties} onClick={() => { setRows(rows.map((old, r) => (r === drum ? old.map((value, n) => (n === i ? !value : value)) : old))); if (!hit) strike(drum) }} />)}
          </div>
        ))}
        <button type="button" className={s.play} onClick={() => setNow(playing ? -1 : 0)}>{playing ? 'Stop' : 'Play the beat'}</button>
      </div>
      <svg viewBox="0 0 400 560" role="img" aria-label="Your Nanga poster">
        <rect width="400" height="560" fill="#0d1c8c" />
        {rows[2].map((hit, i) => <rect key={i} x={i * 50} y="0" width="50" height="560" fill="#ffc400" className={s.mark} data-on={hit} data-hit={(hit && sounding === i) || undefined} />)}
        {rows[0].map((hit, i) => <path key={i} d={`M${i * 50 - 60} 440L${i * 50 + 25} ${150 + (i % 3) * 46}L${i * 50 + 110} 440Z`} fill="#ff5a2e" className={s.mark} data-on={hit} data-hit={(hit && sounding === i) || undefined} />)}
        {rows[1].map((hit, i) => <circle key={i} cx={i * 50 + 25} cy={250 + (i % 4) * 52} r="44" fill="#fff" className={s.mark} data-on={hit} data-hit={(hit && sounding === i) || undefined} />)}
        <rect y="440" width="400" height="120" fill="#0d1c8c" />
        <text x="22" y="528" fontSize="104" fontWeight="700" letterSpacing="-6" fill="#fff" textLength="356" lengthAdjust="spacingAndGlyphs">NANGA</text>
      </svg>
    </div>
  )
}

const stories = [['The last boat to Albina', 6], ['Who mends the outboard motors', 18], ['Eleven kinds of green', 26], ['A school with a jetty', 38], ['Night fishing, nine pictures', 50]] as const
function Contents() {
  return (
    <div className={s.contents}>
      <p aria-hidden="true">M</p>
      <div><h2>In issue two</h2><ul>{stories.map(([title, page]) => <li key={title}><span>{title}</span><b>{page}</b></li>)}</ul></div>
    </div>
  )
}

function Doors() {
  return (
    <div className={s.doors}>
      <h2>Forty doors, one weekend</h2>
      <div aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} style={{ '--i': i % 10, '--room': ['#ffd23f', '#ff7a45', '#fff', '#0b4f8a'][(i * 7 + (i >> 2)) % 4] } as CSSProperties} />)}</div>
    </div>
  )
}

const roasts = [['Zanderij', '#ffe2b8', '#17402c'], ['Coesewijne', '#e06b2e', '#ffe2b8'], ['Brownsberg', '#3a1f14', '#f2a65a'], ['Coronie', '#8fb39a', '#17402c']]
function Roasts() {
  return <ul className={s.roasts}>{roasts.map(([name, pack, mark]) => <li key={name} style={{ background: pack, color: mark }}><SavanaMark /><span>{name}</span></li>)}</ul>
}
