'use client'

import Image from 'next/image'
import { useState } from 'react'
import { DemoMap } from '../_components/DemoMap'
import { DemoOutro } from '../_components/DemoOutro'
import { showResult } from '../_components/showResult'
import { useDemoPage } from '../_components/useDemoPage'
import s from './denta.module.css'

const treatments = [
  { name: 'Check-up', minutes: 30, price: 'SRD 450', short: 'Twice a year, with X-rays when needed.', steps: ['We look at teeth, gums and old fillings.', 'You see the X-ray on the screen next to the chair.', 'You go home with a written plan and its price.'] },
  { name: 'Cleaning', minutes: 40, price: 'SRD 600', short: 'Tartar and stains, plus advice for at home.', steps: ['The hygienist removes tartar above and under the gum line.', 'We polish away coffee and tea stains.', 'You get the right brush size for the gaps between your teeth.'] },
  { name: 'Filling', minutes: 45, price: 'from SRD 850', short: 'White fillings, matched to your tooth.', steps: ['We numb the tooth and wait until you feel nothing.', 'The decay comes out and the filling goes in, layer by layer.', 'We check your bite before you leave the chair.'] },
  { name: 'Root canal', minutes: 90, price: 'from SRD 3,200', short: 'Saves a tooth that would otherwise be pulled.', steps: ['An X-ray shows how deep the infection goes.', 'We clean and seal the canals, often in one visit.', 'A crown can follow later. You decide after we give the price.'] },
  { name: 'Braces and aligners', minutes: 60, price: 'after intake', short: 'For children and adults.', steps: ['A scan replaces the bite of putty.', 'You see the expected result before you say yes.', 'Check-ups every six weeks, on a fixed weekday.'] },
]
const slots: Record<string, string[]> = { Mon: ['08:30', '11:15'], Tue: ['09:00', '14:30', '15:45'], Wed: ['10:30'], Thu: ['08:30', '13:00', '16:15'], Fri: ['09:45', '11:00'] }
const team = [
  { name: 'Dr. S. Ramdin', photo: 'denta-ramdin.webp', role: 'Dentist, root canals', speaks: 'Dutch, English, Sarnami' },
  { name: 'Dr. M. Pinas', photo: 'denta-pinas.webp', role: 'Dentist, children', speaks: 'Dutch, Sranantongo' },
  { name: 'L. Wongso', photo: 'denta-wongso.webp', role: 'Oral hygienist', speaks: 'Dutch, English, Javanese' },
]
const Team = () => (
  <section className={s.team}>
    <h2>Who you will meet</h2>
    <ul>
      {team.map((person) => (
        <li key={person.name}>
          <span className={s.portrait}><Image src={`/demo-assets/${person.photo}`} alt={`${person.name}, ${person.role.toLowerCase()}`} fill sizes="(min-width: 48rem) 33vw, 100vw" /></span>
          <h3>{person.name}</h3><p>{person.role}</p><p>Speaks {person.speaks}</p>
        </li>
      ))}
    </ul>
  </section>
)
const pages = [['home', 'Home'], ['treatments', 'Treatments'], ['practice', 'Practice'], ['contact', 'Contact']] as const

function Logo() {
  return (
    <a href="#/home" className={s.logo} aria-label="DentaCare, home">
      <svg viewBox="0 0 32 36" aria-hidden="true"><path d="M16 5.500C12.500 1.500 2 1 2 11.500c0 6 3 9 4 14.500.700 4 1.500 8 4 8 3.200 0 2.200-10 6-10s2.800 10 6 10c2.500 0 3.300-4 4-8 1-5.500 4-8.500 4-14.500C30 1 19.500 1.500 16 5.500Z" fill="currentColor" /></svg>
      DentaCare
    </a>
  )
}

export default function DentaCarePage() {
  const page = useDemoPage('home')
  const [slot, setSlot] = useState('')
  const [treatment, setTreatment] = useState('')
  const [sent, setSent] = useState(false)

  const board = (
    <div className={s.board} role="group" aria-label="Free times this week">
      {Object.entries(slots).map(([day, times]) => (
        <div key={day}>
          <b>{day}</b>
          {times.map((time) => {
            const value = `${day} ${time}`
            return <button key={time} type="button" aria-pressed={slot === value} aria-label={value} onClick={() => { setSlot(value); setSent(false) }}>{time}</button>
          })}
        </div>
      ))}
    </div>
  )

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
                <details key={item.name} open={index === 0} name="treatment">
                  <summary><h2>{item.name}</h2><span>{item.minutes} min</span><b>{item.price}</b></summary>
                  <div>
                    <ol>{item.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                    <a className={s.button} href="#/contact" onClick={() => setTreatment(item.name)}>Book {item.name.toLowerCase()}</a>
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
            <Team />
          </>
        ) : page === 'contact' ? (
          <section className={s.contact}>
            <div>
              <h1>Make an appointment</h1>
              {sent ? (
                <div ref={showResult} className={s.done} role="status">
                  <h2>{slot} is set aside for you</h2>
                  <p>On the real site you would now get a confirmation by WhatsApp. In this demo nothing was sent.</p>
                  <button type="button" className={s.button} onClick={() => { setSent(false); setSlot('') }}>Choose another time</button>
                </div>
              ) : (
                <form onSubmit={(event) => { event.preventDefault(); if (slot) setSent(true) }}>
                  <fieldset><legend>Pick a free time</legend>{board}</fieldset>
                  <label>What is it for?
                    <select required value={treatment} onChange={(event) => setTreatment(event.target.value)}>
                      <option value="">Choose a treatment</option>
                      {treatments.map((item) => <option key={item.name}>{item.name}</option>)}
                      <option>I am not sure</option>
                    </select>
                  </label>
                  <div className={s.pair}>
                    <label>Name<input required autoComplete="name" /></label>
                    <label>Phone or WhatsApp<input required type="tel" autoComplete="tel" /></label>
                  </div>
                  <button type="submit" className={s.button} disabled={!slot}>{slot ? `Book ${slot}` : 'Pick a time first'}</button>
                </form>
              )}
            </div>
            <div className={s.map}><DemoMap street="Kwattaweg" crossing="Tweede Zijstraat" place="DentaCare" /></div>
          </section>
        ) : (
          <>
            <section className={s.hero}>
              <div className={s.heroCopy}>
                <h1>Your dentist on the Kwattaweg</h1>
                <p className={s.lead}>Check-ups, cleanings and fillings. You know the price before we start.</p>
              </div>
              <div className={s.heroPhoto}><Image src="/demo-assets/denta-room.jpg" alt="Treatment room with a turquoise chair" fill priority sizes="(min-width: 900px) 42vw, 100vw" /></div>
              <div className={s.heroBoard}>
                <h2>Free this week</h2>
                {board}
                <a className={s.button} href="#/contact">{slot ? `Book ${slot}` : 'Make an appointment'}</a>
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

            <Team />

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
