'use client'

import Image from 'next/image'
import { useState } from 'react'
import { DemoOutro } from '../_components/DemoOutro'
import { SavanaMark } from '../_components/SavanaMark'
import s from './ads.module.css'

const themes = [
  { name: 'Shade', a: '#17402C', b: '#FFE2B8', c: '#C42916', onC: '#FFFFFF' },
  { name: 'Cherry', a: '#C42916', b: '#FFE2B8', c: '#17402C', onC: '#FFE2B8' },
  { name: 'Creek', a: '#8FD0C0', b: '#17402C', c: '#FFE2B8', onC: '#17402C' },
]

function Photo({ name, className }: { name: string; className?: string }) {
  return <Image src={`/demo-assets/${name}`} alt="" fill sizes="(min-width: 800px) 40vw, 90vw" className={className} />
}

const ads = [
  { day: 'Mon 2', title: 'New roast', size: '1080×1350', art: <div className={s.roast}><Photo name="savana-beans.webp" /><b>Cocoa,<br />orange peel,<br />a day off.</b><span>New roast<br />from Monday</span></div> },
  { day: 'Thu 5', title: 'Behind the bar', size: '1080×1080', art: <div className={s.bar}><div><Photo name="savana-pour.webp" /></div><b>First cup at seven.</b><SavanaMark /></div> },
  { day: 'Mon 9', title: 'Weekend offer', size: '1080×1080', art: <div className={s.offer}><b>2=1</b><p>Bring somebody.<br />Saturday and Sunday until noon.</p></div> },
  { day: 'Thu 12', title: 'Your cup', size: '1080×1350', art: <div className={s.arch}><div><Photo name="savana-cup.jpg" /></div><b>Three friends, one table</b></div> },
  { day: 'Mon 16', title: 'On the menu', size: '1080×1350', art: <div className={s.menu}><Photo name="savana-iced.webp" /><p><b>Iced Savana</b><span>SRD 95</span></p></div> },
  { day: 'Thu 19', title: 'Open late', size: '1080×1080', art: <div className={s.late}><i /><b>Till ten</b><p>Every Thursday in June</p></div> },
  { day: 'Mon 23', title: 'Bag of the month', size: '1080×1080', art: <div className={s.bag}><b>Take</b><div><Photo name="savana-packaging.webp" /></div><b>it home</b></div> },
  { day: 'Thu 26', title: 'Loyalty card', size: '1080×1350', art: <div className={s.loyal}><div>{Array.from({ length: 9 }, (_, i) => <SavanaMark key={i} />)}</div><b>Nine for you.<br />The tenth is ours.</b></div> },
]

const flyers = [
  { title: 'Saturday tasting', art: <div className={s.tasting}><b>Sip.<br />Guess.<br />Win a bag.</b><p>Saturday 7 June, 10:00<br />Saramaccastraat 00</p><SavanaMark /></div> },
  { title: 'Price list for the counter', art: <div className={s.prices}><b>Coffee</b><ul>{[['Black', '55'], ['With milk', '70'], ['Iced Savana', '95'], ['Bag, 250 g', '240']].map(([name, price]) => <li key={name}><span>{name}</span><span>{price}</span></li>)}</ul><p>Prices in SRD</p></div> },
  { title: 'Breakfast', art: <div className={s.breakfast}><Photo name="savana-pastry.webp" /><b>Coffee and something warm</b><p>SRD 130 until 10:00</p></div> },
  { title: 'We are hiring', art: <div className={s.hiring}><b>Can you carry four cups?</b><p>Weekend barista, 16 hours.<br />Ask for Rosa at the bar.</p></div> },
]

export default function SocialAdsPage() {
  const [index, setIndex] = useState(0)
  const theme = themes[index]

  return (
    <div className={s.site} id="top" style={{ '--a': theme.a, '--b': theme.b, '--c': theme.c, '--on-c': theme.onC } as React.CSSProperties}>
      <main>
        <header className={s.header}>
          <div>
            <h1>One month of Savana</h1>
            <p>Eight ads, four flyers, a story, a profile photo and a cover. Choose the theme and everything follows.</p>
          </div>
          <div className={s.themes} role="group" aria-label="Theme">
            {themes.map((item, i) => (
              <button key={item.name} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
                <span style={{ background: `linear-gradient(90deg, ${item.a} 50%, ${item.b} 50% 80%, ${item.c} 80%)` }} />{item.name}
              </button>
            ))}
          </div>
        </header>

        <section id="ads" className={s.month} aria-label="Eight ads">
          {ads.map((ad, i) => (
            <figure key={ad.title} style={{ '--i': i } as React.CSSProperties} data-tall={ad.size.endsWith('1350')}>
              <div className={s.art} role="img" aria-label={`${ad.title}, ad in ${ad.size}`}>{ad.art}</div>
              <figcaption><b>{ad.title}</b> {ad.day} June, {ad.size}</figcaption>
            </figure>
          ))}
        </section>

        <section id="profile" className={s.profile}>
          <div className={s.page}>
            <div className={s.coverPhoto}><Photo name="savana-pour.webp" /><b>Shade in the middle of the day</b></div>
            <div className={s.identity}><span><SavanaMark /></span><p><b>Savana Coffee</b>Coffee roaster in Paramaribo</p></div>
          </div>
          <figure>
            <div className={s.phone}>
              <div className={s.story} role="img" aria-label="Story in 1080×1920"><Photo name="savana-iced.webp" /><b>Too hot for hot coffee?</b><span>Iced Savana, SRD 95</span></div>
            </div>
          </figure>
          <div className={s.note}>
            <h2>Profile, cover and story</h2>
            <p>The profile photo is only the mark, because it is shown as small as a fingernail. Text in the story stays clear of the top and bottom, where Instagram puts its own buttons.</p>
          </div>
        </section>

        <section id="flyers" className={s.flyers}>
          <div><h2>Four flyers, ready for the printer</h2><p>A4, 210×297 mm, delivered as PDF with 3 mm bleed.</p></div>
          <div className={s.paper}>
            {flyers.map((flyer) => <figure key={flyer.title}><div className={s.art} role="img" aria-label={`Flyer: ${flyer.title}`}>{flyer.art}</div><figcaption><b>{flyer.title}</b></figcaption></figure>)}
          </div>
        </section>
      </main>

      <footer className={s.footer}><SavanaMark /><p><b>Savana Coffee</b>Saramaccastraat 00, Paramaribo</p><p>Monday to Saturday 07:00 to 18:00<br />Thursday until 22:00</p></footer>
      <DemoOutro />
    </div>
  )
}
