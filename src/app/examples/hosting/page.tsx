'use client'

import { useState } from 'react'
import { DemoDialog } from '../_components/DemoDialog'
import { DemoOutro } from '../_components/DemoOutro'
import s from './hosting.module.css'

const sites: { name: string; domain: string; storage: number; traffic: number; visits: string; slow: number[]; down: number[]; ssl: string; renew: string; backup: string }[] = [
  { name: 'KaderBouw', domain: 'kaderbouw.example', storage: 3.4, traffic: 21, visits: 'Mostly photos of building sites', slow: [12], down: [], ssl: '14 September', renew: '2 March', backup: '03:12' },
  { name: 'Bloom', domain: 'bloom.example', storage: 6.1, traffic: 64, visits: 'Busiest on Friday evening', slow: [], down: [21], ssl: '30 August', renew: '19 January', backup: '03:20' },
  { name: 'Warung Indah', domain: 'warungindah.example', storage: 1.2, traffic: 12, visits: 'Quiet, except around noon', slow: [4, 5], down: [], ssl: '2 October', renew: '8 May', backup: '03:27' },
]
const backups = ['Today', 'Yesterday', 'Saturday 21 June', 'Friday 20 June', 'Thursday 19 June', 'Wednesday 18 June', 'Tuesday 17 June']

function Meter({ label, used, limit, note }: { label: string; used: number; limit: number; note: string }) {
  return (
    <div className={s.meter}>
      <h3>{label}</h3>
      <p><b>{used} GB</b> of {limit} GB</p>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used}><span style={{ width: `${(used / limit) * 100}%` }} /></div>
      <p>{note}</p>
    </div>
  )
}

export default function HostingPanelPage() {
  const [index, setIndex] = useState(0)
  const [ask, setAsk] = useState<string | null>(null)
  const [restored, setRestored] = useState<Record<number, string>>({})
  const site = sites[index]
  const trouble = site.slow.length + site.down.length

  return (
    <div className={s.site} id="top">
      <header className={s.header}>
        <div role="group" aria-label="Website">{sites.map((item, i) => <button key={item.domain} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{item.name}</button>)}</div>
        <nav aria-label="Panel"><a href="#uptime">Uptime</a><a href="#usage">Storage</a><a href="#backups">Backups</a><a href="#domain">Domain</a></nav>
      </header>

      <main>
        <section className={s.status}>
          <h1>{site.domain} is online</h1>
          <p>{restored[index] ? `Restored to the backup of ${restored[index].toLowerCase()}, ${site.backup}.` : `Checked a minute ago. The last backup was made at ${site.backup} this morning.`}</p>
        </section>

        <section id="uptime" className={s.uptime}>
          <div className={s.row}><h2>The past 30 days</h2><p>{site.down.length ? 'Offline once, for 11 minutes' : trouble ? 'Never offline, slow for a moment' : 'Never offline'}</p></div>
          <div className={s.days} role="img" aria-label={`30 days: ${30 - trouble} without trouble, ${site.slow.length} slow, ${site.down.length} with an outage`}>
            {Array.from({ length: 30 }, (_, day) => <i key={day} data-state={site.down.includes(day) ? 'down' : site.slow.includes(day) ? 'slow' : 'good'} />)}
          </div>
          <div className={s.row}><p>25 May</p><p className={s.legend}><span data-state="good">No trouble</span><span data-state="slow">Slow</span><span data-state="down">Offline</span></p><p>Today</p></div>
          {site.down.length > 0 && <p className={s.incident}><b>15 June, 02:40 to 02:51.</b> The data centre restarted a server. You got a message at 02:41 and one when it was over.</p>}
        </section>

        <section id="usage" className={s.usage} aria-label="Usage">
          <Meter label="Storage" used={site.storage} limit={10} note={site.storage > 6 ? 'At this pace there is room for another year.' : 'Plenty of room for more pages and photos.'} />
          <Meter label="Bandwidth this month" used={site.traffic} limit={100} note={`${site.visits}. Starts again on 1 July.`} />
        </section>

        <section id="backups" className={s.backups}>
          <div>
            <h2>Go back a day</h2>
            <p>Every night we make a copy of the pages, the photos and everything people have filled in. Broke something? Put yesterday back.</p>
          </div>
          <ul>
            {backups.map((day) => (
              <li key={day}><span><b>{day}</b>{site.backup}</span>{restored[index] === day ? <span>This one is live</span> : <button type="button" aria-label={`Restore ${day}`} onClick={() => setAsk(day)}>Restore</button>}</li>
            ))}
          </ul>
        </section>

        <section id="domain" className={s.domain}>
          <h2>Domain and lock</h2>
          <dl>
            <div><dt>Domain</dt><dd>{site.domain}</dd><dd>Yours until {site.renew}.</dd></div>
            <div><dt>SSL certificate</dt><dd>Active</dd><dd>Renews by itself before {site.ssl}.</dd></div>
            <div><dt>Without www</dt><dd>Works too</dd><dd>www.{site.domain} goes to the same place.</dd></div>
          </dl>
          <ol aria-label="How this site went live"><li>Account made</li><li>Domain connected</li><li>SSL switched on</li><li>Live</li></ol>
        </section>
      </main>

      <footer className={s.footer}><p><b>Basic hosting</b> $20 per month for each website</p><p>Something wrong? Send us a message on WhatsApp.</p></footer>
      <DemoOutro />

      {ask && (
        <DemoDialog label={`Restore ${ask}`} className={s.dialog} onClose={() => setAsk(null)}>
          <h2>Put {ask.toLowerCase()} back?</h2>
          <p>{site.domain} goes back to how it was at {site.backup}. We first save a copy of how it is now, so you can undo this.</p>
          <div><button type="button" onClick={() => { setRestored({ ...restored, [index]: ask }); setAsk(null) }}>Restore this backup</button><button type="button" onClick={() => setAsk(null)}>Keep it as it is</button></div>
        </DemoDialog>
      )}
    </div>
  )
}
