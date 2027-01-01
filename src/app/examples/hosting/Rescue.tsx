'use client'

import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState, type CSSProperties } from 'react'
import { copies, lookOf, type Look, type Site } from './data'
import s from './hosting.module.css'

const steps = ['Saving how it is now', 'Putting pages and photos back', 'Checking that everything opens']
type Live = { look: number; broken: boolean }

/** How a page leaves the browser: it comes loose and falls out, or it waits until the next one covers it and fades. */
const leave = {
  gone: ({ falls, wait, fade }: { falls: boolean; wait: number; fade: number }) => falls
    ? { y: '115%', rotate: 7, transition: { duration: 0.75, ease: [0.55, 0, 0.9, 0.5] as const } }
    : { opacity: 0, transition: { delay: wait, duration: fade } },
}
const flat = { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', y: '0%', rotate: 0 }

function Page({ site, look }: { site: Site; look: Look }) {
  const [ground, ink, accent, onAccent] = site.colours
  return (
    <div className={s.page} style={{ '--p-ground': ground, '--p-ink': ink, '--p-accent': accent, '--p-on': onAccent } as CSSProperties}>
      <p><b>{site.name}</b><span>Menu</span></p>
      <div><Image src={`/demo-assets/${look.photo}.webp`} alt="" fill sizes="(min-width: 60rem) 44rem, 94vw" loading="eager" style={{ objectPosition: look.focus }} /></div>
      <strong>{look.headline}</strong><em>{look.button}</em>
    </div>
  )
}

/** What a browser makes of a page whose design and photos are gone. */
function BrokenPage({ site, look }: { site: Site; look: Look }) {
  return (
    <div className={s.wreck}>
      <p>Warning: style.css not found on line 1</p>
      <strong>{site.name}</strong>
      <p><u>Home</u> <u>Menu</u> <u>Contact</u></p>
      <span>{look.photo}.jpg</span>
      <p>{look.headline}</p><p><u>{look.button}</u></p>
    </div>
  )
}

/** Break the website, look back at any of the last seven nights and put one back. */
export function Rescue({ site }: { site: Site }) {
  const [live, setLive] = useState<Live>({ look: 0, broken: false })
  const [before, setBefore] = useState<Live | null>(null)
  /** The copy on show. null is the website as it is now. */
  const [copy, setCopy] = useState<number | null>(null)
  const [restored, setRestored] = useState<number | null>(null)
  const [step, setStep] = useState<number | null>(null)
  const [seconds, setSeconds] = useState(0)
  const busy = step !== null
  const still = useReducedMotion()

  useEffect(() => {
    if (!live.broken) return
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => clearInterval(timer)
  }, [live.broken])

  useEffect(() => {
    if (step === null || copy === null) return
    const timer = setTimeout(() => {
      if (step < steps.length - 1) return setStep(step + 1)
      setBefore(live)
      setLive({ look: lookOf[copy], broken: false })
      setRestored(copy)
      setCopy(null)
      setStep(null)
    }, 900)
    return () => clearTimeout(timer)
  }, [step, copy, live])

  const smash = () => { setLive({ ...live, broken: true }); setSeconds(0); setCopy(null); setRestored(null); setBefore(null) }
  const restore = (index: number) => { setCopy(index); setStep(0) }
  const undo = () => { if (before) setLive(before); setBefore(null); setRestored(null) }

  const mood = live.broken && !busy ? 'broken' : 'good'
  const look = site.looks[copy === null ? live.look : lookOf[copy]]
  const wreck = copy === null && live.broken
  /** Only right after the blow; who looks at a copy and comes back sees a normal change. */
  const falls = wreck && seconds === 0 && !still
  const title = busy ? 'comes back' : live.broken ? 'is broken' : restored !== null ? 'is back' : 'is online'
  const day = (index: number) => copies[index].toLowerCase()

  return (
    <section className={s.rescue} data-mood={mood}>
      <h1>{site.name} <span key={title}>{title}</span></h1>

      <div id="backups" className={s.browser} data-shake={live.broken}>
        <p className={s.address}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3 7h10v7H3z" /></svg>{site.domain}<span>{copy === null ? 'Now' : copies[copy]}</span></p>
        <div className={s.screen} role="img" aria-label={wreck ? `${site.domain} without its design and photos` : `${site.domain}: ${look.headline}`}>
          <AnimatePresence initial={false} custom={{ falls, wait: still || wreck ? 0 : busy ? 2.5 : 0.25, fade: still ? 0 : 0.35 }}>
            {/* A whole page lies over a broken one, so it can fall off it and be rolled out over it again. */}
            <motion.div key={`${wreck}-${look.photo}`} style={{ zIndex: wreck ? 0 : 1, transformOrigin: '0% 0%' }} variants={leave} exit="gone"
              initial={busy ? { ...flat, clipPath: 'inset(0% 0% 100% 0%)' } : { ...flat, opacity: wreck ? 1 : 0 }} animate={flat}
              transition={{ duration: still ? 0 : busy ? 2.5 : 0.4, ease: busy ? 'linear' : 'easeOut' }}>
              {wreck ? <BrokenPage site={site} look={look} /> : <Page site={site} look={look} />}
            </motion.div>
          </AnimatePresence>
          {busy && <i className={s.scan} />}
        </div>
      </div>

      <div className={s.actions}>
        {busy ? <div className={s.progress} aria-hidden="true"><i style={{ transform: `scaleX(${(step + 1) / steps.length})` }} /></div>
          : copy !== null ? <><button type="button" onClick={() => restore(copy)}>Put this copy back</button><button type="button" data-quiet onClick={() => setCopy(null)}>Back to now</button></>
            : live.broken ? <><button type="button" onClick={() => restore(0)}>Put today’s copy back</button><p className={s.clock}>Broken for <b>{seconds}</b> s</p></>
              : <>{before && <button type="button" onClick={undo}>Undo</button>}<button type="button" data-quiet onClick={smash}>{before ? 'Break it again' : 'Break this website'}</button></>}
      </div>

      <p className={s.tell} role="status">
        {busy ? `${steps[step]}.`
          : copy !== null ? `This is how the website looked ${day(copy)} at ${site.time}. ${live.broken ? 'Put it back and the trouble is over.' : 'You are only looking, nothing has changed.'}`
            : live.broken ? `The design and the photos are gone. No panic: the copy we made at ${site.time} is ready.`
              : restored !== null ? `The copy of ${day(restored)} is online. A real website takes a few minutes. Changed your mind? Undo brings back what was there before.`
                : 'Every night we save a copy of the whole website. So go on, break it, and see how fast it is back.'}
      </p>

      <div className={s.copies} role="group" aria-label="Copies of the website">
        <button type="button" aria-pressed={copy === null} disabled={busy} onClick={() => setCopy(null)}>
          <span>{live.broken ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v9M12 18.5v.2" /></svg> : <Image src={`/demo-assets/${site.looks[live.look].photo}.webp`} alt="" fill sizes="10rem" loading="eager" />}</span>Now
        </button>
        {copies.map((name, index) => (
          <button key={name} type="button" aria-pressed={copy === index} disabled={busy} onClick={() => setCopy(index)}>
            <span><Image src={`/demo-assets/${site.looks[lookOf[index]].photo}.webp`} alt="" fill sizes="10rem" loading="eager" /></span>{name}
          </button>
        ))}
      </div>
    </section>
  )
}
