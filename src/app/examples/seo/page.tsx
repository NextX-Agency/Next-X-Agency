'use client'

import { useState } from 'react'
import { DemoOutro } from '../_components/DemoOutro'
import s from './seo.module.css'

const weeks = ['7 Apr', '14 Apr', '21 Apr', '28 Apr', '5 May', '12 May', '19 May', '26 May', '2 Jun', '9 Jun', '16 Jun', '23 Jun']
const keywords = [
  { word: 'roti paramaribo', page: '/menu', searches: 320, rank: [18, 17, 17, 14, 12, 11, 9, 9, 7, 6, 5, 4] },
  { word: 'warung paramaribo', page: '/', searches: 260, rank: [9, 9, 8, 8, 6, 5, 5, 4, 3, 3, 2, 2] },
  { word: 'saoto soep bestellen', page: '/menu', searches: 140, rank: [24, 24, 22, 19, 19, 16, 13, 12, 12, 10, 9, 8] },
  { word: 'restaurant blauwgrond', page: '/', searches: 210, rank: [11, 10, 10, 12, 13, 12, 12, 13, 14, 13, 14, 14] },
  { word: 'eten afhalen blauwgrond', page: '/order', searches: 90, rank: [31, 30, 28, 28, 25, 22, 22, 20, 18, 17, 17, 16] },
  { word: 'pom catering', page: '/catering', searches: 110, rank: [40, 38, 38, 35, 33, 33, 29, 27, 24, 23, 21, 19] },
]
const checks = [
  { name: 'Sitemap', state: 'Good', text: '14 pages submitted, 14 indexed.' },
  { name: 'robots.txt', state: 'Good', text: 'Google may read everything except the booking form.' },
  { name: 'Loading time on a phone', state: 'Good', text: '1.9 seconds until the menu is visible.' },
  { name: 'Page titles', state: 'Fix', text: 'Catering and Order share the same title.' },
  { name: 'Broken links', state: 'Fix', text: 'The Easter menu still links to a photo that is gone.' },
]
const ideas = [
  { title: 'What is in saoto?', why: '140 people a month search for saoto. Explain the soup and link to ordering.' },
  { title: 'Pom for a birthday: how much per person?', why: 'Answers the first question of everybody who searches for pom catering.' },
  { title: 'Parking and pickup in Blauwgrond', why: 'The page for “restaurant blauwgrond” dropped. It says nothing about Blauwgrond.' },
]

/** Position 1 sits at the top, as on the results page itself. */
function points(rank: number[], width: number, height: number, max: number) {
  return rank.map((value, index) => `${((index / (rank.length - 1)) * width).toFixed(1)},${(((value - 1) / (max - 1)) * height).toFixed(1)}`).join(' ')
}

export default function SeoDashboardPage() {
  const [selected, setSelected] = useState(0)
  const [title, setTitle] = useState('Warung Indah | Roti, saoto and pom in Paramaribo')
  const [description, setDescription] = useState('Order roti, saoto and pom from our kitchen in Blauwgrond. Open every day except Monday, pickup within 25 minutes.')
  const [picked, setPicked] = useState<number[]>([])
  const keyword = keywords[selected]
  const now = keyword.rank[keyword.rank.length - 1]
  const max = Math.ceil(Math.max(...keyword.rank) / 10) * 10
  const rows = [1, ...Array.from({ length: max / 10 }, (_, index) => (index + 1) * 10)]
  const fields = [
    { id: 'title', label: 'Title', value: title, set: setTitle, limit: 60 },
    { id: 'description', label: 'Description', value: description, set: setDescription, limit: 155 },
  ]

  return (
    <div className={s.site} id="top">
      <header className={s.header}>
        <a href="#top"><b>Warung Indah</b> warungindah.example</a>
        <nav aria-label="Dashboard"><a href="#keywords">Keywords</a><a href="#snippet">Search result</a><a href="#ideas">Content</a><a href="#checks">Checks</a><a href="#report">Report</a></nav>
      </header>

      <main>
        <section className={s.summary}>
          <h1>You are on the first page for three of your six keywords</h1>
          <p>In April that was one. This is month three of the three that Monthly SEO runs for at least.</p>
          <ol className={s.months} aria-label="Three months"><li><b>April</b>Titles, sitemap, Search Console</li><li><b>May</b>Menu page rewritten</li><li aria-current="step"><b>June</b>Catering page and Blauwgrond</li></ol>
        </section>

        <section id="keywords" className={s.keywords} aria-label="Keywords">
          <div className={s.tableWrap}>
            <table>
              <thead><tr><th scope="col">Keyword</th><th scope="col">Position</th><th scope="col">Since April</th><th scope="col">Searches a month</th><th scope="col">Page</th></tr></thead>
              <tbody>
                {keywords.map((item, index) => {
                  const last = item.rank[item.rank.length - 1]
                  const gain = item.rank[0] - last
                  return (
                    <tr key={item.word} data-active={index === selected} onClick={() => setSelected(index)}>
                      <th scope="row"><button type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>{item.word}</button></th>
                      <td><b>{last}</b></td>
                      <td data-down={gain < 0}>{gain > 0 ? `${gain} up` : `${-gain} down`}</td>
                      <td>{item.searches}</td>
                      <td>{item.page}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <figure className={s.chart}>
            <figcaption><b>{keyword.word}</b><span>From {keyword.rank[0]} to {now} in twelve weeks</span></figcaption>
            <svg viewBox="-34 -14 560 268" role="img" aria-label={`Position per week for ${keyword.word}: ${keyword.rank.join(', ')}`}>
              <rect x="0" y="0" width="480" height={(9 / (max - 1)) * 220} fill="#e3f3e6" />
              <text x="8" y="16" className={s.zone}>First page</text>
              {rows.map((row) => { const y = ((row - 1) / (max - 1)) * 220; return <g key={row}><path d={`M0 ${y}H480`} stroke="#d5dad6" /><text x="-10" y={y + 4} textAnchor="end">{row}</text></g> })}
              <polyline key={keyword.word} className={s.trend} pathLength={1} points={points(keyword.rank, 480, 220, max)} fill="none" stroke="#0a6b35" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
              {keyword.rank.map((value, index) => <circle key={index} cx={(index / 11) * 480} cy={((value - 1) / (max - 1)) * 220} r="10" fill="transparent"><title>{`${weeks[index]}: position ${value}`}</title></circle>)}
              <circle cx="480" cy={((now - 1) / (max - 1)) * 220} r="6" fill="#0a6b35" />
              <text x="493" y={((now - 1) / (max - 1)) * 220 + 7} className={s.now}>{now}</text>
              <text x="0" y="248">{weeks[0]}</text><text x="480" y="248" textAnchor="end">{weeks[11]}</text>
            </svg>
          </figure>
        </section>

        <section id="snippet" className={s.snippet}>
          <div>
            <h2>How you look in Google</h2>
            <p>Change the text and watch where Google cuts it off.</p>
            {fields.map((field) => (
              <label key={field.id} htmlFor={field.id}>
                <span>{field.label}<output data-over={field.value.length > field.limit}>{field.value.length} of {field.limit}</output></span>
                <textarea id={field.id} rows={field.id === 'title' ? 2 : 4} value={field.value} onChange={(event) => field.set(event.target.value.replace(/\n/g, ''))} />
              </label>
            ))}
          </div>
          <div className={s.google}>
            <p className={s.query}>roti paramaribo</p>
            <div className={s.other} aria-hidden="true"><i /><i /><i /></div>
            <div className={s.result}>
              <p>Warung Indah<span>warungindah.example › menu</span></p>
              <h3>{title.length > 60 ? `${title.slice(0, 57).trimEnd()} ...` : title || 'Untitled page'}</h3>
              <p>{description.length > 155 ? `${description.slice(0, 152).trimEnd()} ...` : description || 'Google picks a sentence from the page itself.'}</p>
            </div>
            <div className={s.other} aria-hidden="true"><i /><i /><i /></div>
          </div>
        </section>

        <section id="ideas" className={s.ideas}>
          <h2>What to write next</h2>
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
          <h2>Technical checks</h2>
          <dl>{checks.map((check) => <div key={check.name} data-state={check.state}><dt>{check.name}</dt><dd>{check.text}</dd><dd>{check.state}</dd></div>)}</dl>
        </section>

        <section id="report" className={s.report}>
          <div>
            <h2>The report in your mailbox</h2>
            <p>On the first working day of the month. Two pages you can read without knowing what a meta tag is.</p>
          </div>
          <article>
            <h3>Report for June</h3>
            <p><b>Better.</b> “Warung paramaribo” went from 4 to 2 since the end of May. “Saoto soep bestellen” is on the first page for the first time.</p>
            <p><b>Not yet.</b> “Restaurant blauwgrond” stays at 14. The page doesn’t say where in Blauwgrond you are, so we write that in July.</p>
            <p><b>From you.</b> Two photos of the takeaway counter, and the price per person for catering.</p>
            {picked.length > 0 && <p><b>Planned for July.</b> {picked.map((index) => ideas[index].title).join(' ')}</p>}
          </article>
        </section>
      </main>
      <footer className={s.footer}><p><b>Warung Indah</b> J.S. Greenstraat 00, Blauwgrond</p><p>Positions measured on 23 June, on a phone in Paramaribo</p></footer>
      <DemoOutro />
    </div>
  )
}
