'use client'

import { useEffect, useRef, useState } from 'react'
import { DemoOutro } from '../_components/DemoOutro'
import { Climb } from './Climb'
import { RankChart } from './RankChart'
import { allVisitors, last, meaning, onFirstPage, searches, visitors, weeks } from './data'
import s from './seo.module.css'

const months = [
  { name: 'April', from: 0, to: 3, work: 'Titles and sitemap put right' },
  { name: 'May', from: 4, to: 7, work: 'Menu page rewritten' },
  { name: 'June', from: 8, to: 11, work: 'Catering page added' },
]
const plates = Math.max(...searches.flatMap((search) => weeks.map((_, week) => visitors(search, week))))
const checks = [
  { name: 'All pages in Google', good: true, text: '14 pages on the site, 14 in Google.' },
  { name: 'Speed on a phone', good: true, text: '1.9 seconds until the menu is there.' },
  { name: 'What Google may read', good: true, text: 'Everything, except the booking form.' },
  { name: 'Page titles', good: false, text: 'Catering and Order have the same title. We give each its own.' },
  { name: 'Broken links', good: false, text: 'The Easter menu links to a photo that is gone. We take the link out.' },
]
const ideas = [
  { title: 'What is in saoto?', why: '720 people a month search for saoto. Explain the soup and link to ordering.' },
  { title: 'Pom for a birthday: how much per person?', why: 'The first question of everybody who searches for pom catering.' },
  { title: 'Parking and pickup in Blauwgrond', why: '“Restaurant blauwgrond” dropped three places. The page says nothing about Blauwgrond.' },
]
const texts = {
  April: { title: 'Home - Welcome to the official website of Warung Indah Restaurant', description: 'Welcome to our website. On this website you will find all information about our restaurant. We have been a household name for years and we are always ready for you with a smile, so do not hesitate to contact us.' },
  June: { title: 'Roti, saoto and pom in Paramaribo | Warung Indah', description: 'Order roti, saoto and pom from our kitchen in Blauwgrond. Open every day except Monday, ready for pickup within 25 minutes.' },
}
const people = (count: number) => (count === 1 ? 'visitor' : 'visitors')
const cut = (text: string, limit: number) => (text.length > limit ? `${text.slice(0, limit - 3).trimEnd()} ...` : text)

export default function SeoDashboardPage() {
  const [selected, setSelected] = useState(0)
  const [week, setWeek] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [text, setText] = useState(texts.June)
  const [picked, setPicked] = useState<number[]>([])
  const search = searches[selected]
  const place = search.rank[week]
  const guests = visitors(search, week)

  // Plays once, when the result page is in view. Whoever prefers no motion gets the result straight away.
  const page = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      if (calm) setWeek(last)
      else setPlaying(true)
    }, { threshold: 0.6 })
    if (page.current) seen.observe(page.current)
    return () => seen.disconnect()
  }, [])
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => (week < last ? setWeek(week + 1) : setPlaying(false)), 620)
    return () => clearTimeout(timer)
  }, [playing, week])

  const goTo = (to: number) => { setPlaying(false); setWeek(to) }
  const play = () => {
    if (!playing && week === last) setWeek(0)
    setPlaying(!playing)
  }

  const fields = [
    { id: 'title' as const, label: 'Title', limit: 60 },
    { id: 'description' as const, label: 'Description', limit: 155 },
  ]

  return (
    <div className={s.site} id="top">
      <header className={s.header}>
        <a href="#top"><b>Warung Indah</b><span>in Google</span></a>
        <nav aria-label="Dashboard"><a href="#keywords">Searches</a><a href="#snippet">Text</a><a href="#ideas">Ideas</a><a href="#checks">Checks</a><a href="#report">Report</a></nav>
      </header>

      <main>
        <section className={s.hero}>
          <div className={s.lead}>
            <h1>From {allVisitors(0)} to {allVisitors(last)} visitors a week</h1>
            <p>People search, and the higher you are, the more of them click. In three months Warung Indah climbed to the first page for {onFirstPage(last) === 3 ? 'three' : onFirstPage(last)} of its six searches.</p>
          </div>

          <div className={s.google}>
            <label className={s.query}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4.5 4.5" /></svg>
              <select aria-label="What people search for" value={selected} onChange={(event) => setSelected(Number(event.target.value))}>{searches.map((item, index) => <option key={item.word} value={index}>{item.word}</option>)}</select>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5" /></svg>
            </label>
            <div ref={page}><Climb search={search} week={week} /></div>
            <div className={s.time}>
              <button type="button" aria-label={playing ? 'Pause' : 'Play the twelve weeks'} onClick={play}><svg viewBox="0 0 20 20" aria-hidden="true"><path d={playing ? 'M5 3h3.5v14H5zM11.5 3H15v14h-3.5z' : 'M5 2.5v15L17.5 10z'} /></svg></button>
              <input type="range" min="0" max={last} value={week} aria-label="Week" aria-valuetext={`${weeks[week]}, place ${place}`} onChange={(event) => goTo(Number(event.target.value))} />
              <output>{weeks[week]}</output>
            </div>
            <div className={s.months} role="group" aria-label="Month">
              {months.map((month) => <button key={month.name} type="button" aria-pressed={week >= month.from && week <= month.to} onClick={() => goTo(month.to)}><b>{month.name}</b>{month.work}</button>)}
            </div>
          </div>

          <div className={s.guests}>
            <p className={s.count}><b>{guests}</b>{people(guests)} a week from this search</p>
            <p className={s.meaning}>{meaning(place)}</p>
            <div className={s.plates} aria-hidden="true">{Array.from({ length: plates }, (_, index) => <i key={index} data-on={index < guests} />)}</div>
            <p className={s.note}>One plate is one visitor. Google needs time to notice changes, so three months is the minimum.</p>
          </div>
        </section>

        <section id="keywords" className={s.keywords}>
          <h2>Six searches, followed every week</h2>
          <table>
            <thead><tr><th scope="col">People search for</th><th scope="col">Place now</th><th scope="col">Since April</th><th scope="col">Visitors a week</th></tr></thead>
            <tbody>
              {searches.map((item, index) => {
                const gain = item.rank[0] - item.rank[last]
                return (
                  <tr key={item.word} data-active={index === selected} onClick={() => setSelected(index)}>
                    <th scope="row"><button type="button" aria-pressed={index === selected}>{item.word}</button></th>
                    <td><b>{item.rank[last]}</b></td>
                    <td data-down={gain < 0}><svg viewBox="0 0 10 10" aria-hidden="true"><path d={gain < 0 ? 'M1 2.5h8L5 8.5z' : 'M1 7.5h8L5 1.5z'} /></svg>{Math.abs(gain)} {gain < 0 ? 'down' : 'up'}</td>
                    <td>{visitors(item, last)}</td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot><tr><th scope="row" colSpan={3}>Together</th><td>{allVisitors(last)}</td></tr></tfoot>
          </table>
          <RankChart search={search} />
        </section>

        <section id="snippet" className={s.snippet}>
          <div>
            <h2>The text that makes people click</h2>
            <p>These two lines are all a searcher sees of you. Rewrite them and watch where Google cuts them off.</p>
            <div className={s.presets} role="group" aria-label="Load a text">
              {(['April', 'June'] as const).map((month) => <button key={month} type="button" aria-pressed={text.title === texts[month].title && text.description === texts[month].description} onClick={() => setText(texts[month])}>{month === 'April' ? 'Before, in April' : 'Now, in June'}</button>)}
            </div>
            {fields.map((field) => (
              <label key={field.id} htmlFor={field.id}>
                <span>{field.label}<output data-over={text[field.id].length > field.limit}>{text[field.id].length > field.limit ? `${text[field.id].length - field.limit} too many` : `${field.limit - text[field.id].length} left`}</output></span>
                <textarea id={field.id} rows={field.id === 'title' ? 2 : 4} value={text[field.id]} onChange={(event) => setText({ ...text, [field.id]: event.target.value.replace(/\n/g, '') })} />
              </label>
            ))}
          </div>
          <div className={s.result} aria-live="polite">
            <p>Warung Indah<span>warungindah.example › menu</span></p>
            <h3>{cut(text.title, 60) || 'Untitled page'}</h3>
            <p>{cut(text.description, 155) || 'Google picks a sentence from the page itself.'}</p>
          </div>
        </section>

        <section id="ideas" className={s.ideas}>
          <div><h2>What to write next</h2><p>Three subjects people search for and you have no page about yet. What you pick goes into the report.</p></div>
          <ul>
            {ideas.map((idea, index) => (
              <li key={idea.title}>
                <div><h3>{idea.title}</h3><p>{idea.why}</p></div>
                <button type="button" aria-pressed={picked.includes(index)} onClick={() => setPicked(picked.includes(index) ? picked.filter((n) => n !== index) : [...picked, index])}>{picked.includes(index) ? 'Planned for July' : 'Plan for July'}</button>
              </li>
            ))}
          </ul>
        </section>

        <section id="checks" className={s.checks}>
          <div><h2>Is the site itself in order?</h2><p>Three things are fine. Two we repair in July.</p></div>
          <ul>
            {checks.map((check) => (
              <li key={check.name} data-good={check.good}>
                <svg viewBox="0 0 24 24" role="img" aria-label={check.good ? 'Fine' : 'To repair'}><circle cx="12" cy="12" r="12" /><path d={check.good ? 'm7 12.5 3.5 3.5L17 8.5' : 'M12 6.5v7M12 17v.2'} /></svg>
                <div><h3>{check.name}</h3><p>{check.text}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section id="report" className={s.report}>
          <div>
            <h2>Every month, a letter you can read</h2>
            <p>In your mailbox on the first working day. No jargon: what went well, what did not, and what we need from you.</p>
          </div>
          <article>
            <header><p><b>Your June in Google</b></p><p>To Warung Indah, 1 July</p></header>
            <p className={s.big}>{allVisitors(last)} visitors a week. In April that was {allVisitors(0)}.</p>
            <p><b>Better.</b> “Warung paramaribo” went from place 4 to 2 since the end of May. “Saoto soep bestellen” is on the first page for the first time.</p>
            <p><b>Not yet.</b> “Restaurant blauwgrond” is at 14, three places lower than in April. The page doesn’t say where in Blauwgrond you are, so we write that in July.</p>
            <p><b>From you.</b> Two photos of the takeaway counter, and the price per person for catering.</p>
            {picked.length > 0 && <div><b>We write in July</b><ul>{picked.map((index) => <li key={index}>{ideas[index].title}</li>)}</ul></div>}
          </article>
        </section>
      </main>
      <footer className={s.footer}><p><b>Warung Indah</b> J.S. Greenstraat 00, Blauwgrond</p><p>Places measured on a phone in Paramaribo. Visitors are worked out from the number of searches and how often people click at each place.</p></footer>
      <DemoOutro />
    </div>
  )
}
