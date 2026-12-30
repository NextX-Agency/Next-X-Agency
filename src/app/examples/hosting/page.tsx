'use client'

import { useState } from 'react'
import { DemoOutro } from '../_components/DemoOutro'
import { Rescue } from './Rescue'
import { Uptime } from './Uptime'
import { limits, photosLeft, sites, visits } from './data'
import s from './hosting.module.css'

function Meter({ label, used, limit, big, note }: { label: string; used: number; limit: number; big: string; note: string }) {
  return (
    <div className={s.meter}>
      <h2>{big}</h2>
      <p>{note}</p>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used} aria-valuetext={`${used} of ${limit} GB`}><span style={{ transform: `scaleX(${used / limit})` }} /></div>
      <p className={s.amount}><b>{label}</b><span>{used} of {limit} GB</span></p>
    </div>
  )
}

export default function HostingPanelPage() {
  const [index, setIndex] = useState(0)
  const [secure, setSecure] = useState(true)
  const site = sites[index]

  return (
    <div className={s.site} id="top">
      <header className={s.header}>
        <div role="group" aria-label="Website">{sites.map((item, i) => <button key={item.domain} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{item.name}</button>)}</div>
        <nav aria-label="Panel"><a href="#backups">Backups</a><a href="#uptime">Uptime</a><a href="#usage">Space</a><a href="#domain">Lock</a></nav>
      </header>

      <main>
        <Rescue key={site.domain} site={site} />
        <Uptime key={`uptime-${site.domain}`} site={site} />

        <section id="usage" className={s.usage} aria-label="Space and traffic">
          <Meter label="Storage" used={site.storage} limit={limits.storage} big={`Room for ${photosLeft(site).toLocaleString('en-US')} more photos`} note="Storage is the cupboard your pages and photos are kept in." />
          <Meter label="Bandwidth" used={site.traffic} limit={limits.traffic} big={`${visits(site).toLocaleString('en-US')} visits this month`} note={`Bandwidth is everything visitors load. ${site.busy} Starts again on the 1st.`} />
        </section>

        <section id="domain" className={s.domain}>
          <div>
            <h2>The lock next to your name</h2>
            <p>{secure ? 'This is what people see above your website. What they fill in travels sealed, so nobody can read along.' : 'Without a certificate the browser warns every visitor. Many of them turn back here.'}</p>
            <div className={s.toggle} role="group" aria-label="SSL certificate">
              <button type="button" aria-pressed={secure} onClick={() => setSecure(true)}>With SSL</button>
              <button type="button" aria-pressed={!secure} onClick={() => setSecure(false)}>Without SSL</button>
            </div>
          </div>
          <div className={s.lock} data-secure={secure} aria-live="polite">
            <svg viewBox="0 0 48 48" aria-hidden="true"><path className={s.shackle} d="M15 23v-7a9 9 0 0 1 18 0v7" /><path className={s.body} d="M9 22h30v21H9z" /><path className={s.hole} d="M24 29v7" /></svg>
            <p><span>{secure ? 'https://' : 'Not secure'}</span>{site.domain}</p>
          </div>
          <dl>
            <div><dt>Domain</dt><dd>{site.domainLeft}</dd></div>
            <div><dt>SSL certificate</dt><dd>{site.certificateLeft}</dd></div>
            <div><dt>With or without www</dt><dd>Both open the same website</dd></div>
          </dl>
        </section>
      </main>

      <footer className={s.footer}><p><b>Basic hosting</b> $20 per month for each website</p><p>Something wrong? Send us a message on WhatsApp.</p></footer>
      <DemoOutro />
    </div>
  )
}
