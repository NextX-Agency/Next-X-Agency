'use client'

import Image from 'next/image'
import { useMotionValueEvent, useScroll } from 'framer-motion'
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { WhatsAppIcon } from '@/components/concepts/WantThis'
import { DemoOutro } from '../_components/DemoOutro'
import { showResult } from '../_components/showResult'
import { House, STEPS, type Look } from './House'
import { PaintTool } from './PaintTool'
import s from './kader.module.css'

const phases = [
  { name: 'Ground', from: 0, weeks: 'Weeks 1 to 4', text: 'We raise the plot above the street so rainwater runs away from the house. Then the floor is poured.' },
  { name: 'Walls', from: STEPS.blocks, weeks: 'Weeks 5 to 12', text: 'Block walls and columns go up. You walk through the rooms and can still move a door.' },
  { name: 'Roof', from: STEPS.frame, weeks: 'Weeks 13 to 16', text: 'Hardwood frame, insulation, then the zinc. From here the rain stops being a problem.' },
  { name: 'Finish', from: STEPS.paint, weeks: 'Weeks 17 to 28', text: 'Paint, windows, wiring, tiles. We do the last round together and fix what you point at.' },
  { name: 'Yours', from: STEPS.yours, weeks: '', text: '' },
]
/** Where the build starts and how far it runs, in scroll pixels: it begins as the plot comes into view and leaves the last fifth for your own choices. */
function track(element: HTMLElement | null) {
  if (!element) return [0, 1]
  const start = element.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.4
  return [start, (element.offsetHeight - window.innerHeight * 0.6) * 0.8]
}

/** A box that gets another place because the text next to it grew or shrank glides there. `part` is the point that counts: 0 its top, 0.5 its middle. */
function useGlide(part: number) {
  const box = useRef<HTMLDivElement>(null)
  const was = useRef<number | null>(null)
  useLayoutEffect(() => {
    const now = box.current!.offsetTop + box.current!.offsetHeight * part
    const moved = was.current === null ? 0 : was.current - now
    was.current = now
    if (moved && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      box.current!.animate({ transform: [`translateY(${moved}px)`, 'none'] }, { duration: 600, easing: 'cubic-bezier(0.2, 0.7, 0.1, 1)', composite: 'add' })
  })
  return box
}

const choices = {
  roof: { label: 'Zinc roof', options: [['red', '#a4301d'], ['green', '#2f6249'], ['grey', '#7d8b91']] },
  walls: { label: 'Walls', options: [['white', '#f6f1e6'], ['yellow', '#eabf5c'], ['blue', '#9cc3cf']] },
  shutters: { label: 'Shutters', options: [['green', '#22573f'], ['brown', '#6d4325'], ['dark blue', '#23405e']] },
} as const
type Choice = keyof typeof choices

const projects = [
  { name: 'Wooden house, Zorg en Hoop', detail: 'Rotten boards out, original shutters kept.', weeks: 11, image: '/demo-assets/kader-wood.webp' },
  { name: 'Veranda, Lelydorp', detail: '32 m² of shade under a zinc roof.', weeks: 3, image: '/demo-assets/kader-porch.webp' },
  { name: 'Office, Tourtonnelaan', detail: 'Walls, wiring, ceiling and floor.', weeks: 6, image: '/demo-assets/kader-inside.webp' },
]

export default function KaderBouwPage() {
  const build = useRef<HTMLElement>(null)
  const copy = useGlide(0)
  const plot = useGlide(0.5)
  const [step, setStep] = useState(0)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => {
    const [start, length] = track(build.current)
    setStep(Math.max(0, Math.min(STEPS.yours, Math.floor(((y - start) / length) * STEPS.yours))))
  })

  const [picked, setPicked] = useState<Record<Choice, string>>({ roof: 'red', walls: 'white', shutters: 'green' })
  const [veranda, setVeranda] = useState(true)
  const [rooms, setRooms] = useState(3)
  const [message, setMessage] = useState('')
  const [chat, setChat] = useState(false)
  const [sent, setSent] = useState('')

  const colour = (key: Choice) => choices[key].options.find(([name]) => name === picked[key])![1]
  const look: Look = { roof: colour('roof'), walls: colour('walls'), shutters: colour('shutters'), veranda }
  const phase = phases.findLastIndex((item) => step >= item.from)
  const yours = step >= STEPS.yours
  /** Every phase brings one shower; the first falls when the build comes into view. */
  const shower = step && phase + 1

  const weeks = 12 + rooms * 5 + (veranda ? 1 : 0)

  const goTo = (from: number) => {
    const [start, length] = track(build.current)
    // Never above the point where the scene fills the screen.
    window.scrollTo({ top: Math.max(start + window.innerHeight * 0.4, start + ((from + 0.5) / STEPS.yours) * length) })
  }
  const ask = (question: string) => {
    setMessage(question)
    setSent('')
    document.getElementById('quote')?.scrollIntoView()
  }
  const askForThis = () =>
    ask(`A house with ${rooms} bedrooms${veranda ? ' and a veranda' : ''}. ${picked.roof.replace(/^./, (letter) => letter.toUpperCase())} zinc roof, ${picked.walls} walls and ${picked.shutters} shutters.`)

  return (
    <div className={s.site} id="top">
      <header className={s.header}>
        <a href="#top" className={s.logo}><svg viewBox="0 0 44 30" aria-hidden="true"><path d="M1 17 22 2l21 15M8 14v15h28V14" fill="none" stroke="currentColor" strokeWidth="4" /></svg>KaderBouw</a>
        <nav aria-label="KaderBouw"><a href="#phases">How we build</a><a href="#work">Our work</a><a href="#quote">Ask for a price</a></nav>
      </header>

      <main>
        <section className={s.opening}>
          <div className={s.photo}>
            <Image src="/demo-assets/kader-roof.webp" alt="Family house in Kwatta with a red zinc roof, just after the rain" fill priority sizes="100vw" />
            <div className={s.rain} aria-hidden="true" /><div className={s.rain} aria-hidden="true" />
          </div>
          <div className={s.roof}>
            <div className={s.sheets} aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</div>
            <h1>We build houses that stay dry</h1>
            <div>
              <p>New houses, renovations and interiors in Paramaribo, Wanica and Commewijne.</p>
              <a href="#quote" className={s.button}>Ask for a price</a>
            </div>
          </div>
          <div className={s.drips} aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</div>
        </section>

        <section id="phases" ref={build} className={s.build}>
          <div className={s.stage} data-dry={step >= STEPS.garden}>
            <div className={s.sky} aria-hidden="true" />
            <div className={s.weather} data-off={step >= STEPS.garden} aria-hidden="true"><div key={shower} className={s.rain} /></div>
            <div ref={copy} className={s.buildCopy}>
              <h2 key={String(yours)}>{yours ? 'Now make it yours' : 'Seven months, sand to key'}</h2>
              <div role="group" aria-label="Building phases" className={s.phaseTabs}>
                {phases.map((item, index) => <button key={item.name} type="button" aria-pressed={phase === index} data-done={index <= phase} onClick={() => goTo(item.from)}>{item.name}</button>)}
              </div>
              {yours ? (
                <div className={s.yours}>
                  {(Object.keys(choices) as Choice[]).map((key) => (
                    <div key={key} role="group" aria-label={choices[key].label}>
                      <span>{choices[key].label}</span>
                      {choices[key].options.map(([name, value]) => <button key={name} type="button" aria-label={name} title={name} aria-pressed={picked[key] === name} style={{ '--c': value } as CSSProperties} onClick={() => setPicked({ ...picked, [key]: name })} />)}
                    </div>
                  ))}
                  <div role="group" aria-label="Bedrooms">
                    <span>Bedrooms</span>
                    {[2, 3, 4].map((count) => <button key={count} type="button" className={s.count} aria-pressed={rooms === count} onClick={() => setRooms(count)}>{count}</button>)}
                  </div>
                  <label><input type="checkbox" checked={veranda} onChange={(event) => setVeranda(event.target.checked)} />With a veranda<b key={weeks}>About {weeks} weeks</b></label>
                  <button type="button" className={s.button} onClick={askForThis}>Ask the price of this house</button>
                </div>
              ) : (
                <div className={s.phaseText}>
                  {phases.slice(0, -1).map((item, index) => (
                    <div key={item.name} data-on={phase === index}>
                      <h3>{item.weeks}</h3>
                      <p>{item.text}</p>
                      <p>You pay per phase, after you have seen it.</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div ref={plot} className={s.plot}>
              <House step={step} look={look} label={yours ? `Your house: ${picked.roof} roof, ${picked.walls} walls, ${picked.shutters} shutters${veranda ? ', with a veranda' : ''}` : `Drawing of a house in the ${phases[phase].name.toLowerCase()} phase`} />
              <div className={s.weather} data-off={step >= STEPS.zinc + 4} aria-hidden="true"><div key={shower} className={s.rain} /></div>
            </div>
          </div>
        </section>

        <PaintTool onAsk={(colour) => ask(`Paint the outside walls of my house ${colour}.`)} />

        <section id="work" className={s.work}>
          <div>
            <h2>Not every job is a whole house</h2>
            <p>We also repair, extend and finish. The bar shows how long each job took next to a house of 28 weeks.</p>
          </div>
          {projects.map((item) => (
            <article key={item.name}>
              <div><Image src={item.image} alt={item.name} fill sizes="(min-width: 800px) 46vw, 100vw" /></div>
              <h3>{item.name}</h3>
              <p>{item.detail}</p>
              <p className={s.weeks} style={{ '--w': item.weeks } as CSSProperties}><i aria-hidden="true" /><b>{item.weeks} weeks</b></p>
            </article>
          ))}
        </section>

        <section id="quote" className={s.quote}>
          <div>
            <h2>What do you want to build?</h2>
            <p>Tell us in two sentences. We come and look, and the visit is free inside Paramaribo.</p>
            <button type="button" className={s.whatsapp} onClick={() => setChat(true)}><WhatsAppIcon />WhatsApp 000-0000</button>
            {chat && <p className={s.chat} role="status">On the real site this opens a chat with the builder. What you typed in the form stays here.</p>}
          </div>
          {sent && (
            <div ref={showResult} className={s.sent} role="status">
              <h3>Thank you, {sent}</h3>
              <p>On the real site your message goes straight to the builder. In this demo nothing was sent.</p>
              <button type="button" onClick={() => setSent('')}>Back to the form</button>
            </div>
          )}
          <form hidden={Boolean(sent)} onSubmit={(event) => { event.preventDefault(); setSent(String(new FormData(event.currentTarget).get('name')).trim()) }}>
            <label>Name<input name="name" required pattern=".*\S.*" title="Your name" maxLength={40} autoComplete="name" /></label>
            <label>Phone<input required type="tel" pattern=".*[0-9].*" title="A phone number" autoComplete="tel" /></label>
            <label className={s.wide}>Where is it?<input required pattern=".*\S.*" title="Street or district" placeholder="Street or district" /></label>
            <label className={s.wide}>What should happen?<textarea required rows={4} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="For example: new roof on a wooden house, about 90 m²" /></label>
            <button type="submit" className={s.button}>Send</button>
          </form>
        </section>
      </main>

      <footer className={s.footer}>
        <div className={s.footIn}>
          <p className={s.logo}>KaderBouw NV</p>
          <p>Yard and office: Indira Gandhiweg 000, Wanica<br />Mon to Fri 07:00 – 16:00, Saturday by appointment</p>
          <p>Office 000-000<br />WhatsApp 000-0000</p>
        </div>
      </footer>
      <DemoOutro />
    </div>
  )
}
