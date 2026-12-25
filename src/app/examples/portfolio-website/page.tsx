'use client'

import Image from 'next/image'
import { useState } from 'react'
import { DemoOutro } from '../_components/DemoOutro'
import { useDemoPage } from '../_components/useDemoPage'
import s from './vibe.module.css'

const work = [
  { id: 'tropica', name: 'Tropica', kind: 'Packaging', year: 2026, bg: '#ff5fa2', fg: '#3b0420', image: '/demo-assets/vibe-tropica.webp', line: 'Juice cartons you can read from across the street.', brief: 'Tropica sold good juice in a carton nobody noticed. The fridge in a Chinese supermarket holds forty brands, and you choose in two seconds.', did: 'We gave each fruit one flat colour and one huge shape. No splashes, no smiling oranges. Six cartons next to each other now form a single picture.', list: ['Six cartons', 'Fridge sticker', 'Delivery van'] },
  { id: 'nanga', name: 'Nanga', kind: 'Festival identity', year: 2026, bg: '#1c36d8', fg: '#eaf0ff', image: '/demo-assets/vibe-nanga.webp', line: 'A drum festival that looks as loud as it sounds.', brief: 'Two days, eleven groups, no budget for television. Everything had to work on a wall and on a phone.', did: 'We drew one drum skin and cut it into rhythms. Every group got its own beat, so every poster is different and still clearly Nanga.', list: ['Eleven posters', 'Wristbands', 'Stage cloth'] },
  { id: 'mara', name: 'Mara', kind: 'Magazine', year: 2025, bg: '#ffb400', fg: '#2f1c00', image: '/demo-assets/vibe-mara.webp', line: 'A magazine about the river, twice a year.', brief: 'Writers and photographers along the Marowijne wanted a place for long stories. It had to survive a boat trip.', did: 'A small format, thick uncoated paper and one typeface. Photographs always get a full page. Captions wait at the back.', list: ['Issue one and two', 'Subscription card', 'Launch evening'] },
  { id: 'open-house', name: 'Open House', kind: 'Campaign', year: 2025, bg: '#00a870', fg: '#00261a', image: '/demo-assets/vibe-open-house.webp', line: 'Forty front doors open for one weekend.', brief: 'Artists open their studios once a year. Visitors kept getting lost between them.', did: 'We made the sign the campaign. A bright door frame stands at every address, and the same frame is on the map, the posters and the shirts.', list: ['Forty frames', 'Folding map', 'Shirts'] },
  { id: 'savana', name: 'Savana', kind: 'Coffee brand', year: 2024, bg: '#17402c', fg: '#ffe2b8', image: '/demo-assets/savana-packaging.webp', line: 'Coffee from the savanna belt, in a bag that keeps quiet.', brief: 'A small roaster was moving from the market to the shelf and needed one mark for bag, cup and sign.', did: 'An arch, a sun and a lot of dark green. The label is a single shape, so new roasts only need a new colour.', list: ['Logo', 'Bags', 'Shop sign'] },
]

export default function StudioVibePage() {
  const page = useDemoPage('work')
  const [kind, setKind] = useState('')
  const [copied, setCopied] = useState(false)
  const index = work.findIndex((item) => page === item.id)
  const project = work[index]
  const next = work[(index + 1) % work.length]
  const colours = project ? { '--bg': project.bg, '--fg': project.fg } as React.CSSProperties : undefined

  return (
    <div className={s.site} style={colours}>
      <header className={s.header}>
        <a href="#/work" className={s.logo}>Studio Vibe</a>
        <nav aria-label="Studio Vibe">
          <a href="#/work" aria-current={page === 'work' ? 'page' : undefined}>Work</a>
          <a href="#/studio" aria-current={page === 'studio' ? 'page' : undefined}>Studio</a>
          <a href="#/contact" aria-current={page === 'contact' ? 'page' : undefined}>Contact</a>
        </nav>
      </header>

      <main key={page}>
        {project ? (
          <article>
            <div className={s.projectTop}>
              <h1>{project.name}</h1>
              <p>{project.line}</p>
            </div>
            <div className={s.projectImage}><Image src={project.image} alt={`${project.name}, ${project.kind.toLowerCase()}`} fill priority sizes="100vw" /></div>
            <div className={s.story}>
              <div><h2>The question</h2><p>{project.brief}</p></div>
              <div><h2>What we made</h2><p>{project.did}</p></div>
              <ul>{project.list.map((item) => <li key={item}>{item}</li>)}<li>{project.kind}, {project.year}</li></ul>
            </div>
            <a href={`#/${next.id}`} className={s.next} style={{ '--bg': next.bg, '--fg': next.fg } as React.CSSProperties}><span>Next project</span><b>{next.name}</b></a>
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
            <h1>hello@<wbr />studiovibe<wbr />.example</h1>
            <div>
              <p>Write what you make, what bothers you about how it looks now, and when it has to be ready.</p>
              <button type="button" className={s.copy} onClick={() => { navigator.clipboard?.writeText('hello@studiovibe.example').then(() => setCopied(true), () => setCopied(false)) }}><span aria-live="polite">{copied ? 'Address copied' : 'Copy the address'}</span></button>
              <p>Studio: Zwartenhovenbrugstraat 00, upstairs<br />Phone 000-000</p>
            </div>
          </section>
        ) : (
          <section aria-labelledby="work-title">
            <div className={s.intro}>
              <h1 id="work-title">Brands, packages and posters from Paramaribo</h1>
              <div role="group" aria-label="Show">
                {['', 'Packaging', 'Print', 'Brand'].map((item) => <button key={item} type="button" aria-pressed={kind === item} onClick={() => setKind(item)}>{item || 'Everything'}</button>)}
              </div>
            </div>
            <div className={s.wall}>
              {work.filter((item) => !kind || (kind === 'Packaging' ? ['tropica', 'savana'] : kind === 'Print' ? ['mara', 'nanga', 'open-house'] : ['nanga', 'savana']).includes(item.id)).map((item) => (
                <a key={item.id} href={`#/${item.id}`} style={{ '--bg': item.bg, '--fg': item.fg } as React.CSSProperties}>
                  <span className={s.wallImage}><Image src={item.image} alt="" fill sizes="(min-width: 800px) 60vw, 100vw" priority={item.id === 'tropica'} /></span>
                  <h2>{item.name}</h2>
                  <p>{item.line}</p>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className={s.footer}>
        {page !== 'contact' && <a href="#/contact">Got something that needs drawing? Write to us.</a>}
        <p>Studio Vibe, Paramaribo. Closed in August.</p>
      </footer>
      <DemoOutro />
    </div>
  )
}
