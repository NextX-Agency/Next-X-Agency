'use client'

import { useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import Link from 'next/link'
import { Heart, MessageCircle, Send } from 'lucide-react'
import { BrowserFrame } from '@/components/work/DeviceFrames'
import { cn } from '@/lib/utils'
import { cleanName, DEFAULT_NAME, faces, fitLines, initialOf, INK, MAX_NAME, PAPER, readableOn, studioColours, type Face } from './name-studio'
import './name-studio.css'

/** A name set as large as its room allows, in units of the piece it is printed on. */
function Lettering({ text, face, className, ...room }: { text: string; face: Face; className?: string } & Parameters<typeof fitLines>[2]) {
  const { leading, tracking } = faces[face]
  return (
    <span className={cn('nx-studio-text', `nx-studio-${face}`, className)}>
      {fitLines(text, face, room).map((line, i) => (
        <span key={i} style={{ fontSize: `${line.size}cqw`, lineHeight: leading, letterSpacing: `${tracking}em` }}>{line.text}</span>
      ))}
    </span>
  )
}

function Bag({ name, initial }: { name: string; initial: string }) {
  return (
    <div className="nx-studio-bag">
      <i className="nx-studio-cord nx-studio-cord-back" />
      <i className="nx-studio-cord" />
      <div className="nx-studio-bag-body">
        <Lettering text={name} face="text" width={84} height={12} maxSize={9} className="nx-studio-bag-name" />
        <Lettering text={initial} face="mark" width={112} height={200} maxSize={118} className="nx-studio-bag-initial" />
      </div>
    </div>
  )
}

/** Visitors type their business name, pick a colour and see both on things we make. Nothing is stored or sent. */
export function NameStudio() {
  const id = useId()
  const [typed, setTyped] = useState('')
  const [colour, setColour] = useState(studioColours[0].value)
  const [busy, setBusy] = useState(false)
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined)

  const name = cleanName(typed)
  const initial = initialOf(name)
  const picked = studioColours.find(({ value }) => value === colour)
  const on = readableOn(colour)

  // The pieces lift a little while something changes and lie down again after it.
  const lift = () => {
    setBusy(true)
    clearTimeout(settle.current)
    settle.current = setTimeout(() => setBusy(false), 450)
  }
  const paint = (value: string) => {
    setColour(value)
    lift()
  }
  const lean = (wall: HTMLElement, x: number, y: number) => {
    wall.style.setProperty('--nx-studio-x', x.toFixed(3))
    wall.style.setProperty('--nx-studio-y', y.toFixed(3))
  }
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const wall = event.currentTarget
    const box = wall.getBoundingClientRect()
    lean(wall, ((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1)
  }

  return (
    <section className="nx-studio" aria-labelledby={`${id}-title`}>
      <div className="wrap nx-studio-head">
        <h2 id={`${id}-title`} className="t-h1 max-w-[9ch]">See your name on it</h2>
        <div className="grid gap-6">
          <div>
            <label htmlFor={`${id}-name`} className="mb-2 block text-[0.875rem] font-semibold">Your business name</label>
            <input
              id={`${id}-name`}
              className="field"
              value={typed}
              maxLength={MAX_NAME}
              placeholder={DEFAULT_NAME}
              autoComplete="organization"
              autoCapitalize="words"
              spellCheck={false}
              enterKeyHint="done"
              onChange={(event) => {
                setTyped(event.target.value)
                lift()
              }}
            />
          </div>
          <fieldset>
            <legend className="mb-2 text-[0.875rem] font-semibold">Your colour</legend>
            <div className="flex flex-wrap items-center gap-2">
              {studioColours.map((option) => (
                <label key={option.value} className="nx-studio-swatch" style={{ '--nx-studio-swatch': option.value } as CSSProperties}>
                  <input type="radio" name={`${id}-colour`} className="sr-only" checked={option === picked} onChange={() => paint(option.value)} />
                  <span className="sr-only">{option.name}</span>
                </label>
              ))}
              <label className={cn('nx-studio-own', !picked && 'is-picked')}>
                <input type="color" value={colour} onChange={(event) => paint(event.target.value)} />
                Pick your own
              </label>
            </div>
          </fieldset>
        </div>
      </div>

      <div
        className="nx-studio-wall"
        role="img"
        aria-label={`${name} on a website, a social post, a business card and a paper bag, in ${picked ? picked.name.toLowerCase() : 'your own colour'}`}
        data-busy={busy}
        style={{ '--nx-studio-c': colour, '--nx-studio-on': on, '--nx-studio-off': on === INK ? PAPER : INK } as CSSProperties}
        onPointerMove={follow}
        onPointerLeave={(event) => lean(event.currentTarget, 0, 0)}
      >
        <div className="nx-studio-stage" aria-hidden="true">
          <div className="nx-studio-piece nx-studio-site">
            <BrowserFrame label={name}>
              <div className="nx-studio-page">
                <div className="nx-studio-page-copy">
                  <span className="nx-studio-nav"><span>Shop</span><span>About</span><span>Contact</span></span>
                  <Lettering text={name} face="text" width={48} height={29} maxSize={13} maxLines={3} even />
                  <span className="nx-studio-pill">Order now</span>
                </div>
                <div className="nx-studio-photo"><Bag name={name} initial={initial} /></div>
              </div>
            </BrowserFrame>
          </div>

          <div className="nx-studio-piece nx-studio-paperbag"><Bag name={name} initial={initial} /></div>

          <div className="nx-studio-piece nx-studio-card nx-studio-card-back">
            <div className="nx-studio-stock"><Lettering text={initial} face="mark" width={60} height={60} maxSize={42} /></div>
          </div>
          <div className="nx-studio-piece nx-studio-card nx-studio-card-front">
            <div className="nx-studio-stock">
              <span className="nx-studio-person"><span>Your name</span><span>Owner</span></span>
              <Lettering text={name} face="wide" width={88} height={36} maxSize={34} />
            </div>
          </div>

          <div className="nx-studio-piece nx-studio-social">
            <div className="nx-studio-post">
              <span className="nx-studio-post-head">
                <i><Lettering text={initial} face="mark" width={7} height={8} maxSize={6.5} /></i>
                <Lettering text={name} face="text" width={72} height={8} maxSize={5.5} />
              </span>
              <span className="nx-studio-post-art">
                <span className="nx-studio-open">Now open</span>
                <Lettering text={name.toUpperCase()} face="poster" width={90} height={92} maxSize={92} maxLines={3} />
              </span>
              <span className="nx-studio-post-actions"><Heart /><MessageCircle /><Send /></span>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap nx-studio-foot">
        <p className="t-lead">This is a quick preview. We design your real identity by hand.</p>
        <Link href="/contact?service=branding-design#form-title" className="btn btn-primary">Make it real</Link>
      </div>
    </section>
  )
}
