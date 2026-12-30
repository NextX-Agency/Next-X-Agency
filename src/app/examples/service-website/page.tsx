'use client'

import Image from 'next/image'
import { useRef, useState, useSyncExternalStore } from 'react'
import { DemoMap } from '../_components/DemoMap'
import { DemoOutro } from '../_components/DemoOutro'
import { showResult } from '../_components/showResult'
import { openDemoPage, useDemoPage } from '../_components/useDemoPage'
import { complaints, findTreatment, freeSlots, team, toothName, treatments, type Person, type Slot } from './practice'
import { Smile } from './Smile'
import s from './denta.module.css'

const pages = [['home', 'Home'], ['treatments', 'Treatments'], ['practice', 'Practice'], ['contact', 'Contact']] as const
const reasons = [['Check-up', 'Check-up'], ['Cleaning', 'Cleaning'], ['Braces and aligners', 'Braces']] as const

/** Today as text, empty while the server renders, so a free time always lies in the future. */
const never = () => () => {}
const useToday = () => useSyncExternalStore(never, () => new Date().toDateString(), () => '')

function Logo() {
  return (
    <a href="#/home" className={s.logo} aria-label="DentaCare, home">
      <svg viewBox="0 0 32 36" aria-hidden="true"><path d="M16 5.500C12.500 1.500 2 1 2 11.500c0 6 3 9 4 14.500.700 4 1.500 8 4 8 3.200 0 2.200-10 6-10s2.800 10 6 10c2.500 0 3.300-4 4-8 1-5.500 4-8.500 4-14.500C30 1 19.500 1.500 16 5.500Z" fill="currentColor" /></svg>
      DentaCare
    </a>
  )
}

function Team({ today, onBook }: { today: string; onBook: (slot: Slot) => void }) {
  return (
    <section className={s.team}>
      <h2>Who you will meet</h2>
      <ul>
        {(Object.keys(team) as Person[]).map((key) => {
          const person = team[key]
          const first = today ? freeSlots(new Date(today), key === 'wongso' ? 'Cleaning' : 'Check-up').find((slot) => slot.who === key) : undefined
          return (
            <li key={key}>
              <span className={s.portrait}><Image src={person.photo} alt="" fill sizes="(min-width: 48rem) 33vw, 40vw" /></span>
              <div>
                <h3>{person.name}</h3><p>{person.role}</p><p>Speaks {person.speaks}</p>
                <button type="button" onClick={() => first && onBook(first)}>{first ? `Free ${first.day} ${first.time}` : 'See free times'}</button>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function DentaCarePage() {
  const page = useDemoPage('home')
  const today = useToday()
  const [tooth, setTooth] = useState(0)
  const [treatment, setTreatment] = useState('')
  const [slotId, setSlotId] = useState('')
  const [patient, setPatient] = useState('')
  const [phone, setPhone] = useState('')
  const [sent, setSent] = useState(false)
  const mouth = useRef<HTMLDivElement>(null)

  const chosen = findTreatment(treatment)
  const free = today ? freeSlots(new Date(today), treatment) : []
  // A time that does not fit the new treatment falls away by itself.
  const slot = free.find((item) => item.id === slotId)
  const reason = complaints.find((item) => item.plan === treatment)

  const choose = (name: string) => { setTreatment(name); setSent(false) }
  const point = (id: number) => { setTooth(id); choose('') }
  /** On a phone the answer sits under the mouth: bring both into view. */
  const watch = () => { if (matchMedia('(max-width: 59.99rem)').matches) mouth.current?.scrollIntoView({ block: 'start' }) }
  const book = (item: Slot, name = treatment) => { choose(name); setSlotId(item.id); openDemoPage('contact') }
  const meet = (item: Slot) => { setTooth(0); book(item, item.who === 'wongso' ? 'Cleaning' : 'Check-up') }

  return (
    <div className={s.site}>
      <header className={s.header}>
        <Logo />
        <nav aria-label="DentaCare">
          {pages.map(([id, label]) => <a key={id} href={`#/${id}`} aria-current={page === id ? 'page' : undefined}>{label}</a>)}
        </nav>
        <p>Call <b>000-000</b></p>
      </header>

      <main>
        {page === 'treatments' ? (
          <section className={s.page}>
            <h1>Treatments and prices</h1>
            <p className={s.lead}>You hear the exact price before we start. These are the prices for adults without insurance.</p>
            <div className={s.treatments}>
              {treatments.map((item, index) => (
                <details key={item.name} open={index === 0}>
                  <summary><h2>{item.name}</h2><span>{item.minutes} min</span><b>{item.price}</b></summary>
                  <div>
                    <div>
                      <ol>{item.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                      <a className={s.button} href="#/contact" onClick={() => choose(item.name)}>Choose a time</a>
                    </div>
                    <div className={s.shown}><Smile show={item.show} /></div>
                  </div>
                </details>
              ))}
            </div>
          </section>
        ) : page === 'practice' ? (
          <>
            <section className={s.practice}>
              <div>
                <h1>Three chairs, no waiting room full of people</h1>
                <p className={s.lead}>We plan one patient per chair per half hour. If we run late, you get a message before you leave home.</p>
              </div>
              <div className={s.practicePhoto}><Image src="/demo-assets/denta-room.jpg" alt="Treatment room with a turquoise chair and daylight from the left" fill priority sizes="(min-width: 900px) 50vw, 100vw" /></div>
            </section>
            <Team today={today} onBook={meet} />
          </>
        ) : page === 'contact' ? (
          <section className={s.contact}>
            <div>
              {sent && slot ? (
                <div ref={showResult} className={s.done} role="status">
                  <h1>Thank you, {patient.trim()}</h1>
                  <p>Your request is on its way to the practice. They call to confirm the time.</p>
                  <div className={s.card}>
                    <div className={s.cardSmile}><Smile show={chosen?.show} tooth={tooth} /></div>
                    <p className={s.cardTime}><b>{slot.time}</b>{slot.day} {slot.date}</p>
                    <dl>
                      <div><dt>For</dt><dd>{chosen ? `${chosen.name}, ${chosen.minutes} min` : 'A first look, 30 min'}</dd></div>
                      {tooth > 0 && <div><dt>Tooth</dt><dd>{toothName(tooth)}</dd></div>}
                      <div><dt>With</dt><dd>{team[slot.who].name}</dd></div>
                      <div><dt>Price</dt><dd>{chosen?.price ?? 'SRD 450'}</dd></div>
                      <div><dt>Bring</dt><dd>ID and insurance card</dd></div>
                    </dl>
                  </div>
                  <p>This is a demo, so nothing was really sent.</p>
                  <button type="button" className={s.button} onClick={() => setSent(false)}>Change the request</button>
                </div>
              ) : (
                <>
                  <h1>Make an appointment</h1>
                  <form onSubmit={(event) => { event.preventDefault(); if (slot) setSent(true) }}>
                    <label>What is it for?
                      <select value={treatment} onChange={(event) => choose(event.target.value)}>
                        <option value="">I am not sure, take a look</option>
                        {treatments.map((item) => <option key={item.name}>{item.name}</option>)}
                      </select>
                    </label>
                    {tooth > 0 && <p className={s.about}>About your {toothName(tooth)}. <button type="button" onClick={() => setTooth(0)}>Not about a tooth</button></p>}
                    <fieldset>
                      <legend>Pick a free time</legend>
                      <div className={s.board}>
                        {[...new Set(free.map((item) => item.date))].map((date) => {
                          const times = free.filter((item) => item.date === date)
                          return (
                            <div key={date}>
                              <b>{times[0].day}<span>{date}</span></b>
                              {times.map((item) => <button key={item.id} type="button" aria-pressed={slotId === item.id} aria-label={`${item.id}, ${team[item.who].name}`} onClick={() => setSlotId(item.id)}>{item.time}</button>)}
                            </div>
                          )
                        })}
                      </div>
                      <p className={s.with} aria-live="polite">{slot ? `${slot.id} with ${team[slot.who].name}` : 'Tap a time to see who you get.'}</p>
                    </fieldset>
                    <div className={s.pair}>
                      <label>First name<input required pattern=".*\S.*" title="Your first name" autoComplete="given-name" maxLength={24} value={patient} onChange={(event) => setPatient(event.target.value)} /></label>
                      <label>Phone or WhatsApp<input required type="tel" autoComplete="tel" pattern=".*[0-9].*" title="A phone number" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
                    </div>
                    <button type="submit" className={s.button} disabled={!slot}>{slot ? `Ask for ${slot.day} ${slot.time}` : 'Pick a time first'}</button>
                  </form>
                </>
              )}
            </div>
            <div className={s.map}><DemoMap street="Kwattaweg" crossing="Tweede Zijstraat" place="DentaCare" /></div>
          </section>
        ) : (
          <>
            <section className={s.hero}>
              <div className={s.heroCopy}>
                <h1>Point at the tooth. We do the rest.</h1>
                <p className={s.lead}>Your dentist on the Kwattaweg. You know the price before we start.</p>
              </div>
              <div className={s.heroSmile} ref={mouth}><Smile open show={chosen?.show} tooth={tooth} onPick={(id) => { point(id); watch() }} /></div>
              <div className={s.ask}>
                <div className={s.reasons} role="group" aria-label="What brings you here?">
                  <button type="button" aria-pressed={tooth > 0} onClick={() => { point(tooth || 23); watch() }}>It hurts</button>
                  {reasons.map(([name, label]) => <button key={name} type="button" aria-pressed={!tooth && treatment === name} onClick={() => { setTooth(0); choose(name); watch() }}>{label}</button>)}
                </div>
                <div aria-live="polite" className={s.answer}>
                  {chosen ? (
                    <div key={treatment}>
                      <h2>{chosen.name}</h2>
                      <p>{tooth ? reason?.why : chosen.short}</p>
                      <p className={s.facts}><b>{chosen.price}</b><b>{chosen.minutes} min</b></p>
                      <div className={s.soon}>
                        {free.slice(0, 3).map((item) => <button key={item.id} type="button" onClick={() => book(item)}>{item.day}<b>{item.time}</b></button>)}
                      </div>
                      <a className={s.button} href="#/contact">All free times</a>
                    </div>
                  ) : tooth ? (
                    <div key={tooth}>
                      <h2>{toothName(tooth).replace(/^./, (letter) => letter.toUpperCase())}</h2>
                      <p>When does it hurt?</p>
                      <div className={s.complaints}>{complaints.map((item) => <button key={item.says} type="button" onClick={() => { choose(item.plan); watch() }}>{item.says}</button>)}</div>
                    </div>
                  ) : (
                    <div>
                      <h2>Tap the tooth that bothers you</h2>
                      <p>No pain? Choose what you come for and see what happens in the chair.</p>
                      <a className={s.button} href="#/contact">Make an appointment</a>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className={s.visit}>
              <h2>Your first visit takes 40 minutes</h2>
              <ol>
                <li><b>10 min</b><p>We talk. What hurts, what scares you, what you already tried.</p></li>
                <li><b>15 min</b><p>We look, with photos and an X-ray.</p></li>
                <li><b>15 min</b><p>You get a plan with prices. Nothing starts until you say so.</p></li>
              </ol>
            </section>

            <Team today={today} onBook={meet} />

            <section className={s.prices}>
              <h2>What it costs</h2>
              <ul>{treatments.slice(0, 4).map((item) => <li key={item.name}><h3>{item.name}</h3><p>{item.short}</p><b>{item.price}</b></li>)}</ul>
              <a href="#/treatments" className={s.textLink}>All treatments explained</a>
            </section>

            <section className={s.pain}>
              <h2>In pain right now?</h2>
              <p>Call before 10:00 and we see you the same day. Outside opening hours the voicemail tells you which dentist is on duty.</p>
              <b>000-000</b>
            </section>
          </>
        )}
      </main>

      <footer className={s.footer}>
        <div><Logo /><p>Kwattaweg 000<br />Paramaribo</p><p>Parking behind the building. The entrance has no steps.</p></div>
        <table>
          <caption>Opening hours</caption>
          <tbody>
            <tr><th scope="row">Mon, Thu</th><td>08:00 – 17:00</td></tr>
            <tr><th scope="row">Tue, Wed</th><td>08:00 – 16:30</td></tr>
            <tr><th scope="row">Friday</th><td>08:00 – 13:00</td></tr>
            <tr><th scope="row">Weekend</th><td>Emergency line</td></tr>
          </tbody>
        </table>
        <nav aria-label="Footer">{pages.map(([id, label]) => <a key={id} href={`#/${id}`}>{label}</a>)}</nav>
      </footer>
      <DemoOutro />
    </div>
  )
}
