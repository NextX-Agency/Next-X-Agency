'use client'

import Image from 'next/image'
import { useState, type CSSProperties, type MouseEvent } from 'react'
import { DemoOutro } from '../_components/DemoOutro'
import { useDemoPage } from '../_components/useDemoPage'
import { Piece } from './Pieces'
import s from './vibe.module.css'

const work = [
  { id: 'tropica', name: 'Tropica', kind: 'Packaging', year: 2026, bg: '#ff5fa2', fg: '#3b0420', image: '/demo-assets/vibe-tropica.webp', line: 'Juice cartons you can read from across the street.', brief: 'Tropica sold good juice in a carton nobody noticed. The fridge in a Chinese supermarket holds forty brands, and you choose in two seconds.', did: 'We gave each fruit one flat colour and one huge shape. No splashes, no smiling oranges. Six cartons next to each other now form a single picture.', list: ['Six cartons', 'Fridge sticker', 'Delivery van'] },
  { id: 'nanga', name: 'Nanga', kind: 'Festival identity', year: 2026, bg: '#1c36d8', fg: '#eaf0ff', image: '/demo-assets/vibe-nanga.webp', line: 'A drum festival that looks as loud as it sounds.', brief: 'Two days, eleven groups, no budget for television. Everything had to work on a wall and on a phone.', did: 'We drew one drum skin and cut it into rhythms. Every group got its own beat, so every poster is different and still clearly Nanga.', list: ['Eleven posters', 'Wristbands', 'Stage cloth'] },
  { id: 'mara', name: 'Mara', kind: 'Magazine', year: 2025, bg: '#ffb400', fg: '#2f1c00', image: '/demo-assets/vibe-mara.webp', line: 'A magazine about the river, twice a year.', brief: 'Writers and photographers along the Marowijne wanted a place for long stories. It had to survive a boat trip.', did: 'A small format, thick uncoated paper and one typeface. Photographs always get a full page. Captions wait at the back.', list: ['Issue one and two', 'Subscription card', 'Launch evening'] },
  { id: 'open-house', name: 'Open House', kind: 'Campaign', year: 2025, bg: '#00a870', fg: '#00261a', image: '/demo-assets/vibe-open-house.webp', line: 'Forty front doors open for one weekend.', brief: 'Artists open their studios once a year. Visitors kept getting lost between them.', did: 'We made the sign the campaign. A bright door frame stands at every address, and the same frame is on the map, the posters and the shirts.', list: ['Forty frames', 'Folding map', 'Shirts'] },
  { id: 'savana', name: 'Savana', kind: 'Coffee brand', year: 2024, bg: '#17402c', fg: '#ffe2b8', image: '/demo-assets/savana-bag.webp', line: 'Coffee from the savanna belt, in a bag that keeps quiet.', brief: 'A small roaster was moving from the market to the shelf and needed one mark for bag, cup and sign.', did: 'An arch, a sun and a lot of dark green. The label is a single shape, so new roasts only need a new colour.', list: ['Logo', 'Bags', 'Shop sign'] },
]
type Project = (typeof work)[number]
const paint = (item: Project, i = 0) => ({ '--bg': item.bg, '--fg': item.fg, '--i': i }) as CSSProperties

/** The sheet that was tapped grows into the page it opens, and on the way back it goes into the stack again. Browsers without view transitions just open the page. */
const TRAVEL = `
::view-transition-group(vibe-sheet), ::view-transition-group(vibe-shot) { animation-duration: .65s; animation-timing-function: cubic-bezier(.6, 0, .1, 1); }
::view-transition-old(vibe-sheet), ::view-transition-new(vibe-sheet), ::view-transition-old(vibe-shot), ::view-transition-new(vibe-shot) { width: 100%; height: 100%; object-fit: cover; object-position: 0 0; animation-duration: .45s; }
::view-transition-old(vibe-shot) { display: none; }
::view-transition-new(vibe-shot) { object-position: 50% 50%; animation: none; }
::view-transition-new(vibe-shot):only-child { animation: vibe-in .45s both; }
@keyframes vibe-in { from { opacity: 0; } }
`
/** `from` and `to` are the same sheet before and after; without them the pages only fade into each other. */
function travel(event: MouseEvent, id: string, from: HTMLElement | null, to: () => HTMLElement | null) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  event.preventDefault()
  const name = (sheet: HTMLElement | null, on: boolean) => {
    if (!sheet) return
    sheet.style.viewTransitionName = on ? 'vibe-sheet' : ''
    const shot = sheet.querySelector<HTMLElement>('[data-shot]')
    if (shot) shot.style.viewTransitionName = on ? 'vibe-shot' : ''
  }
  let landed: HTMLElement | null = null
  name(from, true)
  document.startViewTransition(async () => {
    const opened = new Promise((resolve) => window.addEventListener('hashchange', () => setTimeout(resolve, 40), { once: true }))
    window.location.hash = `#/${id}`
    await opened
    name(from, false)
    landed = to()
    name(landed, true)
  }).finished.finally(() => name(landed, false))
}

const wants = ['a package', 'a poster', 'a logo', 'a magazine', 'a campaign']
const times = ['next month', 'before Keti Koti', 'before Christmas', 'when it is good']

export default function StudioVibePage() {
  const page = useDemoPage('work')
  const [open, setOpen] = useState(0)
  /** The stack is dealt once; who comes back finds it as it was. */
  const [dealt, setDealt] = useState(false)
  const [want, setWant] = useState(wants[1])
  const [when, setWhen] = useState(times[0])
  const [ink, setInk] = useState(1)
  const [copied, setCopied] = useState('')
  const index = work.findIndex((item) => page === item.id)
  const project = work[index]
  const next = work[(index + 1) % work.length]
  const colours = project ? paint(project) : page === 'contact' ? paint(work[ink]) : undefined

  const letter = `Hello Studio Vibe,\n\nWe need ${want}, ready ${when}. ${work[ink].name} is the project of yours we keep looking at.\n\nWhen can you come by for an afternoon?`
  const copy = (text: string, what: string) => { navigator.clipboard?.writeText(text).then(() => setCopied(what), () => setCopied('failed')) }

  const go = (event: MouseEvent) => {
    const link = event.target instanceof Element && event.target.closest<HTMLElement>('a[href^="#/"]')
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) return
    const id = link.getAttribute('href')!.slice(2)
    if (id === page) return
    setDealt(true)
    const cover = () => document.querySelector<HTMLElement>('[data-cover]')
    if (project && id === 'work') {
      setOpen(index)
      travel(event, id, cover(), () => document.querySelector(`main a[href="#/${project.id}"]`))
    } else if (work.some((item) => item.id === id)) travel(event, id, link, cover)
    else travel(event, id, null, () => null)
  }

  return (
    <div className={s.site} style={colours} onClick={go}>
      <style>{TRAVEL}</style>
      <header className={s.header}>
        <a href="#/work" className={s.logo}>Studio Vibe</a>
        <nav aria-label="Studio Vibe">
          <a href="#/work" data-return aria-current={page === 'work' ? 'page' : undefined}>Work</a>
          <a href="#/studio" aria-current={page === 'studio' ? 'page' : undefined}>Studio</a>
          <a href="#/contact" aria-current={page === 'contact' ? 'page' : undefined}>Contact</a>
        </nav>
      </header>

      <main key={page}>
        {project ? (
          <article>
            <div className={s.cover} data-cover>
              <div className={s.projectTop}><h1>{project.name}</h1><p>{project.line}</p></div>
              <div className={s.projectImage} data-shot><Image src={project.image} alt={`${project.name}, ${project.kind.toLowerCase()}`} fill priority sizes="(min-width: 60rem) 60vw, 100vw" /></div>
            </div>
            <div className={s.story}>
              <div><h2>The question</h2><p>{project.brief}</p></div>
              <div><h2>What we made</h2><p>{project.did}</p></div>
              <ul>{project.list.map((item) => <li key={item}>{item}</li>)}<li>{project.kind}, {project.year}</li></ul>
            </div>
            <Piece id={project.id} />
            <a href="#/work" data-return className={s.back}>All work</a>
            <a href={`#/${next.id}`} className={s.next} style={paint(next)}><span>Next project</span><b>{next.name}</b></a>
          </article>
        ) : page === 'studio' ? (
          <section className={s.studio}>
            <h1>We are four people with one big table</h1>
            <div>
              <p>Studio Vibe draws brands, packages and posters in Paramaribo. Everybody you meet at the first conversation also works on the project.</p>
              <p>We take on six projects a year. It means you sometimes wait a month. It also means we never hand your work to an intern.</p>
              <h2>How it goes</h2>
              <p>First an afternoon together, at your place. Then two weeks of silence. After that you see one idea, worked out, with the reasons. Not three to pick from.</p>
            </div>
          </section>
        ) : page === 'contact' ? (
          <section className={s.contact}>
            <h1>Start with a letter</h1>
            <div className={s.choose}>
              <fieldset><legend>We need</legend>{wants.map((item) => <button key={item} type="button" aria-pressed={want === item} onClick={() => { setWant(item); setCopied('') }}>{item}</button>)}</fieldset>
              <fieldset><legend>Ready</legend>{times.map((item) => <button key={item} type="button" aria-pressed={when === item} onClick={() => { setWhen(item); setCopied('') }}>{item}</button>)}</fieldset>
              <fieldset><legend>In the spirit of</legend>{work.map((item, i) => <button key={item.id} type="button" className={s.swatch} style={{ background: item.bg, color: item.fg }} aria-pressed={ink === i} onClick={() => { setInk(i); setCopied('') }}>{item.name}</button>)}</fieldset>
            </div>
            <div className={s.letter}>
              <p>To: hello@<wbr />studiovibe<wbr />.example</p>
              <p aria-live="polite">{letter.split(new RegExp(`(${want}|${when}|${work[ink].name})`)).map((part, i) => (i % 2 ? <span key={part}>{part}</span> : part))}</p>
              <button type="button" className={s.copy} onClick={() => copy(letter, 'letter')}>{copied === 'letter' ? 'Letter copied' : copied === 'failed' ? 'Select the text to copy it' : 'Copy the letter'}</button>
            </div>
            <p className={s.where}>Studio: Zwartenhovenbrugstraat 00, upstairs<br />Phone 000-000 <button type="button" onClick={() => copy('hello@studiovibe.example', 'address')}>{copied === 'address' ? 'Address copied' : 'Copy the mail address'}</button></p>
          </section>
        ) : (
          <section className={s.wall} aria-labelledby="work-title" data-dealt={dealt || undefined} style={{ '--open': open } as CSSProperties}>
            <div className={s.intro}>
              <h1 id="work-title">Brands, packages and posters from Paramaribo</h1>
              <p>Pull a sheet from the stack.</p>
            </div>
            <div className={s.stack}>
              {work.map((item, i) => (
                <a key={item.id} href={`#/${item.id}`} className={s.sheet} style={paint(item, i)} data-open={open === i || undefined} data-after={i > open || undefined}
                  onPointerEnter={(event) => { if (event.pointerType === 'mouse') setOpen(i) }}
                  onFocus={(event) => { if (event.currentTarget.matches(':focus-visible')) setOpen(i) }}
                  onClick={(event) => {
                    // By finger on a wide screen the first tap pulls the sheet out, the second opens it.
                    if (open !== i && matchMedia('(min-width: 60rem)').matches) { event.preventDefault(); event.nativeEvent.stopImmediatePropagation(); setOpen(i) }
                  }}>
                  <h2>{item.name}</h2>
                  <span className={s.shot} data-shot><Image src={item.image} alt="" fill sizes="(min-width: 60rem) 60vw, 100vw" loading="eager" /></span>
                  <p><span>{item.line}</span><span>{item.kind}, {item.year}</span></p>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className={s.footer}>
        {page !== 'contact' && <a href="#/contact">Got something that needs drawing? Write to us.</a>}
        <p>Studio Vibe, Zwartenhovenbrugstraat 00, Paramaribo<br />Tuesday to Friday, 09:00 – 17:00. Closed in August.</p>
      </footer>
      <DemoOutro />
    </div>
  )
}
