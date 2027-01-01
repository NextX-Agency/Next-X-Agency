'use client'

import { useRef, useState } from 'react'
import { DemoOutro } from '../_components/DemoOutro'
import { SavanaMark } from '../_components/SavanaMark'
import { ads, flyers, Photo, themes, themeStyle } from './art'
import { Phone, type View } from './Phone'
import s from './ads.module.css'

export default function SocialAdsPage() {
  // Every ad is a card with two sides: the new theme goes on the back, then the wall turns over.
  const [turn, setTurn] = useState({ count: 0, sides: [0, 1] })
  const [view, setView] = useState<View>('grid')
  const phone = useRef<HTMLDivElement>(null)
  const theme = turn.sides[turn.count % 2]

  const choose = (index: number) => {
    if (index === theme) return
    const sides = [...turn.sides]
    sides[(turn.count + 1) % 2] = index
    setTurn({ count: turn.count + 1, sides })
  }
  const show = (next: View) => {
    setView(next)
    phone.current?.scrollIntoView({ block: 'start' })
    phone.current?.focus({ preventScroll: true })
  }

  return (
    <div className={s.site} id="top" style={themeStyle(theme)}>
      <div>
        <main>
          <header className={s.header}>
            <h1>One month of Savana</h1>
            <p>Eight ads, four flyers, a story, a profile photo and a cover for March. Pick a theme and the whole month turns over.</p>
          </header>
          <div className={s.themes} role="group" aria-label="Theme">
            {themes.map((item, i) => (
              <button key={item.name} type="button" aria-pressed={i === theme} onClick={() => choose(i)}>
                <span style={{ background: `linear-gradient(90deg, ${item.a} 45%, ${item.b} 45% 75%, ${item.c} 75%)` }} />{item.name}
              </button>
            ))}
          </div>

          <section id="ads" className={s.month} aria-label="Eight ads">
            {ads.map((ad, i) => (
              <button key={ad.title} type="button" data-tall={ad.tall} style={{ '--i': i } as React.CSSProperties} onClick={() => show(i)} aria-label={`${ad.title}, ${ad.day} March. Show it in the feed`}>
                <span className={s.date}><b>{ad.day.split(' ')[1]}</b>{ad.day.startsWith('Mon') ? 'Monday' : 'Thursday'}</span>
                <span className={s.card} data-lift={turn.count ? turn.count % 2 : undefined} style={{ transform: `rotateY(${turn.count * 180}deg)` }}>
                  {turn.sides.map((side, n) => <span key={n} className={s.art} data-back={n === 1} style={themeStyle(side)}>{ad.art}</span>)}
                </span>
                <span className={s.name}><b>{ad.title}</b>{ad.tall ? '1080×1350' : '1080×1080'}</span>
              </button>
            ))}
          </section>

          <section id="profile" className={s.profile}>
            <div className={s.note}>
              <h2>And this is how your followers see it</h2>
              <p>Tap a post to open it, tap twice to like it. The profile photo opens the story.</p>
              <button type="button" onClick={() => show('story')}>Play the story</button>
            </div>
            <div className={s.phone} ref={phone} tabIndex={-1} role="group" aria-label="Savana on a phone"><Phone view={view} setView={setView} /></div>
            <div className={s.page}>
              <div className={s.coverPhoto} role="img" aria-label="Cover photo"><Photo name="savana-pour.webp" /><b>Shade in the middle of the day</b></div>
              <div className={s.identity}><span><SavanaMark /></span><p><b>Savana Coffee</b>Coffee roaster in Paramaribo</p></div>
            </div>
            <p className={s.why}>The profile photo is only the mark, because it is shown as small as a fingernail. The name is on the cover, where there is room for it.</p>
          </section>

          <section id="flyers" className={s.flyers}>
            <div><h2>Four flyers, ready for the printer</h2><p>A4, 210×297 mm, delivered as PDF with 3 mm bleed.</p></div>
            <div className={s.paper}>
              {flyers.map((flyer) => <figure key={flyer.title}><div className={s.art} role="img" aria-label={`Flyer: ${flyer.title}`}>{flyer.art}</div><figcaption>{flyer.title}</figcaption></figure>)}
            </div>
          </section>
        </main>
        <footer className={s.footer}><SavanaMark /><p><b>Savana Coffee</b>Saramaccastraat 00, Paramaribo</p><p>Monday to Saturday 07:00 to 18:00<br />Thursday until 22:00</p></footer>
      </div>
      <DemoOutro />
    </div>
  )
}
