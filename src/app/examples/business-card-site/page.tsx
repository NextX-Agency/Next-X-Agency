'use client'

import Image from 'next/image'
import { useState } from 'react'
import { WhatsAppIcon } from '@/components/concepts/WantThis'
import { DemoOutro } from '../_components/DemoOutro'
import { showResult } from '../_components/showResult'
import s from './kader.module.css'

const projects = [
  { name: 'Family house, Kwatta', type: 'New build', detail: '140 m², concrete block and hardwood. Seven months.', image: '/demo-assets/kader-roof.webp' },
  { name: 'Wooden house, Zorg en Hoop', type: 'Renovation', detail: 'Rotten boards out, original shutters kept. Eleven weeks.', image: '/demo-assets/kader-wood.webp' },
  { name: 'Veranda, Lelydorp', type: 'Renovation', detail: '32 m² of shade with a zinc roof. Three weeks.', image: '/demo-assets/kader-porch.webp' },
  { name: 'Office, Tourtonnelaan', type: 'Interior', detail: 'Walls, wiring, ceiling and floor. Six weeks.', image: '/demo-assets/kader-inside.webp' },
]
const filters = ['All', 'New build', 'Renovation', 'Interior']

const phases = [
  { name: 'Ground', weeks: 'Weeks 1 to 4', text: 'We raise the plot above the street so rainwater runs away from the house. Then the floor is poured.' },
  { name: 'Walls', weeks: 'Weeks 5 to 12', text: 'Block walls and columns go up. You walk through the rooms and can still move a door.' },
  { name: 'Roof', weeks: 'Weeks 13 to 16', text: 'Hardwood frame, insulation, then the zinc. From here the rain stops being a problem.' },
  { name: 'Finish', weeks: 'Weeks 17 to 28', text: 'Windows, wiring, tiles, paint. We do the last round together and fix what you point at.' },
]

/** The same house at each phase: later layers appear as the build moves on. */
function House({ phase }: { phase: number }) {
  return (
    <svg viewBox="0 0 720 420" className={s.house} role="img" aria-label={`Drawing of a house: ${phases[phase].name.toLowerCase()} phase`}>
      <path d="M0 372h720v48H0z" fill="#7d6a55" />
      <path d="M96 344h528l24 28H72z" fill="#a08b72" />
      <path d="M112 326h496v20H112z" fill="#dfe5e7" />
      <g data-on={phase >= 1}>
        <path d="M136 176h448v150H136z" fill={phase >= 3 ? '#f4efe4' : '#aab4b8'} />
        {phase < 3 && <path d="M136 206h448M136 236h448M136 266h448M136 296h448M176 176v30M256 176v30M336 176v30M416 176v30M496 176v30M216 206v30M296 206v30M376 206v30M456 206v30M536 206v30M176 236v30M256 236v30M336 236v30M416 236v30M496 236v30M216 266v30M296 266v30M376 266v30M456 266v30M536 266v30" stroke="#8a969b" strokeWidth="3" />}
        <path d="M200 216h72v64h-72zM448 216h72v64h-72zM332 210h60v116h-60z" fill="#2b3438" />
      </g>
      <g data-on={phase >= 2}>
        <path d="M84 180 208 74h304l124 106z" fill="#a4301d" />
        <path d="M124 180 230 74M168 180 258 74M212 180 288 74M256 180 316 74M300 180 344 74M344 180 356 74M388 180 372 74M432 180 402 74M476 180 432 74M520 180 460 74M564 180 488 74M600 180 506 74" stroke="#7f2114" strokeWidth="4" />
        <path d="M78 176h564v12H78z" fill="#7f2114" />
      </g>
      <g data-on={phase >= 3}>
        <path d="M206 222h27v52h-27zM239 222h27v52h-27zM454 222h27v52h-27zM487 222h27v52h-27z" fill="#8fc4d6" />
        <path d="M172 212h24v72h-24zM276 212h24v72h-24zM420 212h24v72h-24zM524 212h24v72h-24z" fill="#2f6b4f" />
        <path d="M338 216h48v110h-48z" fill="#2f6b4f" />
        <circle cx="378" cy="274" r="4" fill="#f4efe4" />
        <path d="M40 372c-10-60 4-120 30-150 10 40 12 100 4 150zM660 372c-14-40-6-90 14-120 16 30 20 80 12 120z" fill="#3f7d57" />
      </g>
    </svg>
  )
}

export default function KaderBouwPage() {
  const [filter, setFilter] = useState('All')
  const [phase, setPhase] = useState(2)
  const [sent, setSent] = useState('')
  const shown = projects.filter((item) => filter === 'All' || item.type === filter)

  return (
    <div className={s.site} id="top">
      <header className={s.header}>
        <a href="#top" className={s.logo}><svg viewBox="0 0 44 30" aria-hidden="true"><path d="M1 17 22 2l21 15M8 14v15h28V14" fill="none" stroke="currentColor" strokeWidth="4" /></svg>KaderBouw</a>
        <nav aria-label="KaderBouw"><a href="#work">Our work</a><a href="#phases">How we build</a><a href="#quote">Ask for a price</a></nav>
      </header>

      <main>
        <section className={s.hero}>
          <Image src="/demo-assets/kader-roof.webp" alt="New house with a red zinc roof under a tropical sky" fill priority sizes="100vw" />
        </section>
        <section className={s.roof}>
          <h1>We build houses that stay dry</h1>
          <div>
            <p>New houses, renovations and interiors in Paramaribo, Wanica and Commewijne.</p>
            <a href="#quote" className={s.button}>Ask for a price</a>
          </div>
        </section>

        <section id="work" className={s.work}>
          <div className={s.workHead}>
            <h2>Built by us</h2>
            <div role="group" aria-label="Filter projects">
              {filters.map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
            </div>
          </div>
          <ul data-count={shown.length}>
            {shown.map((item) => (
              <li key={item.name}>
                <div><Image src={item.image} alt={item.name} fill sizes="(min-width: 800px) 60vw, 100vw" /></div>
                <h3>{item.name}</h3>
                <p>{item.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="phases" className={s.phases}>
          <div className={s.phaseCopy}>
            <h2>Seven months, four phases</h2>
            <div role="group" aria-label="Building phases" className={s.phaseTabs}>
              {phases.map((item, index) => <button key={item.name} type="button" aria-pressed={phase === index} data-done={index <= phase} onClick={() => setPhase(index)}>{item.name}</button>)}
            </div>
            <div aria-live="polite">
              <h3>{phases[phase].weeks}</h3>
              <p>{phases[phase].text}</p>
              <p>You pay per phase, after you have seen it.</p>
            </div>
          </div>
          <House phase={phase} />
        </section>

        <section id="quote" className={s.quote}>
          <div>
            <h2>What do you want to build?</h2>
            <p>Tell us in two sentences. We come and look, and the visit is free inside Paramaribo.</p>
            <a href="#quote" className={s.whatsapp} onClick={(event) => { event.preventDefault(); setSent('WhatsApp') }}><WhatsAppIcon />WhatsApp 000-0000</a>
          </div>
          {sent ? (
            <div ref={showResult} className={s.sent} role="status">
              <h3>{sent === 'WhatsApp' ? 'Here WhatsApp would open' : `Thank you, ${sent}`}</h3>
              <p>{sent === 'WhatsApp' ? 'On the real site this button starts a chat with the builder.' : 'On the real site your message goes straight to the builder. In this demo nothing was sent.'}</p>
              <button type="button" onClick={() => setSent('')}>Back to the form</button>
            </div>
          ) : (
            <form onSubmit={(event) => { event.preventDefault(); setSent(String(new FormData(event.currentTarget).get('name'))) }}>
              <label>Name<input name="name" required autoComplete="name" /></label>
              <label>Phone<input required type="tel" autoComplete="tel" /></label>
              <label className={s.wide}>Where is it?<input required placeholder="Street or district" /></label>
              <label className={s.wide}>What should happen?<textarea required rows={4} placeholder="For example: new roof on a wooden house, about 90 m²" /></label>
              <button type="submit" className={s.button}>Send</button>
            </form>
          )}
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
