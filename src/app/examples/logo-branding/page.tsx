'use client'

import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import Image from 'next/image'
import { useState } from 'react'
import { DemoOutro } from '../_components/DemoOutro'
import { SavanaMark } from '../_components/SavanaMark'
import { Construction } from './Construction'
import { Sign } from './Sign'
import s from './savana.module.css'

const colours = [
  { name: 'Forest', hex: '#17402C', fg: '#FFE2B8', use: 'Backgrounds, bags, the shop front', share: 50 },
  { name: 'Husk', hex: '#FFE2B8', fg: '#17402C', use: 'Labels, paper, text on Forest', share: 28 },
  { name: 'Cherry', hex: '#D8341F', fg: '#FFFFFF', use: 'One accent at a time: a price, a new roast', share: 14 },
  { name: 'Creek', hex: '#8FD0C0', fg: '#17402C', use: 'Cold drinks only', share: 8 },
]
const lockups = ['Full', 'Mark', 'Name'] as const
const line = 'Tastes like cocoa, orange peel and a day off.'

function save(blob: Blob, name: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}

/** The mark in one colour on a transparent ground, as the visitor chose it. */
async function download(kind: 'svg' | 'png', colour: string, name: string) {
  const path = (await (await fetch('/demo-assets/savana-mark.svg')).text()).replace(/fill="#[0-9A-Fa-f]{6}"/, `fill="${colour}"`)
  const file = new Blob([path.replace('<svg ', '<svg width="1000" height="1200" ')], { type: 'image/svg+xml' })
  if (kind === 'svg') return save(file, `savana-mark-${name}.svg`)
  const image = new window.Image()
  image.src = URL.createObjectURL(file)
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = 1000
  canvas.height = 1200
  canvas.getContext('2d')!.drawImage(image, 0, 0, 1000, 1200)
  URL.revokeObjectURL(image.src)
  canvas.toBlob((blob) => blob && save(blob, `savana-mark-${name}.png`))
}

export default function SavanaBrandPage() {
  const [ground, setGround] = useState(1)
  const [lockup, setLockup] = useState<(typeof lockups)[number]>('Full')
  const [copied, setCopied] = useState('')
  const [failed, setFailed] = useState(false)
  const [words, setWords] = useState(line)
  // The stamps that were already there, so new ones land one after the other.
  const [card, setCard] = useState({ had: 6, stamps: 6 })
  const { had, stamps } = card
  const stamp = (to: number) => setCard({ had: stamps, stamps: to })
  const colour = colours[ground]
  const count = words.trim().split(/\s+/).filter(Boolean).length

  const get = (kind: 'svg' | 'png') => { setFailed(false); download(kind, colour.fg, colour.name.toLowerCase()).catch(() => setFailed(true)) }
  const grounds = (label: string) => (
    <div role="group" aria-label={label}>{colours.map((item, index) => <button key={item.name} type="button" aria-pressed={ground === index} onClick={() => setGround(index)}>{item.name}</button>)}</div>
  )

  return (
    <div className={s.site} id="top">
      <header className={s.header}>
        <a href="#top" className={s.logo}><SavanaMark />Savana</a>
        <nav aria-label="Brand document"><a href="#logo">Logo</a><a href="#colour">Colour</a><a href="#type">Type</a><a href="#mood">Moodboard</a><a href="#mockups">Mockups</a></nav>
      </header>

      <main>
        <section className={s.cover}>
          <div className={s.sky}>
            <i className={s.sun} />
            <h1>Savana</h1>
          </div>
          <p>The complete identity of a small coffee roaster in Paramaribo: one logo, four colours, two typefaces and the rules to use them.</p>
        </section>

        <Construction />

        <section id="logo" className={s.logoLab} style={{ background: colour.hex, color: colour.fg }}>
          <div className={s.stage}>
            <MotionConfig reducedMotion="user" transition={{ duration: 0.5, ease: [0.3, 0.7, 0.1, 1] }}>
              <AnimatePresence mode="popLayout" initial={false}>
                {lockup !== 'Name' && <motion.span key="mark" layout="position" layoutDependency={lockup} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><SavanaMark /></motion.span>}
                {lockup !== 'Mark' && <motion.b key="name" layout="position" layoutDependency={lockup} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Savana</motion.b>}
              </AnimatePresence>
            </MotionConfig>
          </div>
          <div className={s.controls}>
            <h2>Try it on every colour</h2>
            <div role="group" aria-label="Version">{lockups.map((item) => <button key={item} type="button" aria-pressed={lockup === item} onClick={() => setLockup(item)}>{item === 'Full' ? 'Mark and name' : `${item} only`}</button>)}</div>
            {grounds('Background')}
            <p>
              <button type="button" onClick={() => get('png')}>Download the mark as PNG</button>
              <button type="button" onClick={() => get('svg')}>Download as SVG</button>
              <span role="status">{failed && 'That did not work, please try again.'}</span>
            </p>
          </div>
        </section>

        <section className={s.rules} aria-label="Rules for the logo">
          <figure>
            <svg viewBox="0 0 300 260" role="img" aria-label="Clear space around the mark: a third of its width on every side">
              <path d="M50 20h200v220H50z" fill="none" stroke="#D8341F" strokeWidth="2" strokeDasharray="6 6" />
              <path d="M90 60h120v140H90z" fill="none" stroke="#D8341F" strokeWidth="1.5" />
              <g transform="translate(90 60) scale(1.2 1.1667)" color="#17402C"><SavanaMark raw /></g>
              <path d="M150 22v36M52 130h36" stroke="#D8341F" strokeWidth="2" />
            </svg>
            <figcaption><b>Give it room.</b> Keep a third of its width free on every side.</figcaption>
          </figure>
          <figure>
            <div className={s.small}><SavanaMark style={{ width: 96 }} /><SavanaMark style={{ width: 48 }} /><SavanaMark style={{ width: 24 }} /><SavanaMark style={{ width: 16 }} /></div>
            <figcaption><b>It works at 16 pixels.</b> Below 24, use the mark without the name.</figcaption>
          </figure>
          <figure>
            <div className={s.wrong}>
              <span style={{ transform: 'scaleX(1.5)' }}><SavanaMark /></span>
              <span style={{ transform: 'rotate(-18deg)' }}><SavanaMark /></span>
              <span style={{ background: '#D8341F', color: '#17402C' }}><SavanaMark /></span>
            </div>
            <figcaption><b>Not like this.</b> Never stretched, tilted or dark on Cherry.</figcaption>
          </figure>
        </section>

        <section id="colour" className={s.colours} aria-labelledby="colour-title">
          <h2 id="colour-title" className="sr-only">Colour</h2>
          {colours.map((item) => (
            <button key={item.name} type="button" style={{ background: item.hex, color: item.fg, flexGrow: item.share }} aria-label={`Copy ${item.name}, ${item.hex}`}
              onClick={() => { navigator.clipboard?.writeText(item.hex).then(() => setCopied(item.hex), () => setCopied('')) }}>
              <b>{item.name}</b>
              <span key={String(copied === item.hex)}>{copied === item.hex ? 'Copied' : item.hex}</span>
              <span>{item.share}% of the brand. {item.use}.</span>
            </button>
          ))}
        </section>

        <section id="type" className={s.type}>
          <label className={s.write}>
            <textarea rows={3} maxLength={90} value={words} spellCheck={false} onChange={(event) => setWords(event.target.value)} aria-describedby="words" />
            <span id="words" aria-live="polite">{count > 9 ? `${count} words is too long for Caprasimo. Say it in nine.` : 'Type your own line. Caprasimo carries nine words at most.'}</span>
          </label>
          <div><p className={s.specimen}>Aa</p><h2>Caprasimo</h2><p>For names, prices and short lines. It is loud, so it says little.</p></div>
          <div><p className={`${s.specimen} ${s.plain}`}>Aa</p><h2>Hanken Grotesk</h2><p>For everything you read: labels, menus, the website and this page.</p></div>
        </section>

        <section id="mood" className={s.mood}>
          <h2>What it should feel like</h2>
          <div>
            <figure><Image src="/demo-assets/savana-beans.webp" alt="Roasted beans from above" fill sizes="(min-width: 800px) 40vw, 100vw" /></figure>
            <figure><Image src="/demo-assets/savana-pour.webp" alt="Barista pouring coffee" fill sizes="(min-width: 800px) 30vw, 50vw" /></figure>
            <p>Slow, green and a bit stubborn. Shade in the middle of a hot day.</p>
            <figure><Image src="/demo-assets/savana-iced.webp" alt="Glass of iced coffee in the sun" fill sizes="(min-width: 800px) 30vw, 50vw" /></figure>
            <figure><Image src="/demo-assets/savana-cup.jpg" alt="Three cups of coffee held together" fill sizes="(min-width: 800px) 40vw, 100vw" /></figure>
          </div>
        </section>

        <section id="mockups" className={s.mockups} aria-label="Mockups">
          <figure className={s.bag}>
            <Image src="/demo-assets/savana-packaging.webp" alt="Savana coffee bag, cup and table card" fill sizes="100vw" />
            <span className={s.onBag} aria-hidden="true"><SavanaMark /><b>Savana</b><small>Dark roast<br />250 g</small></span>
          </figure>
          <div className={s.goods}>
            <div className={s.takeaway}>
              <svg viewBox="0 0 300 380" role="img" aria-label={`Takeaway cup in ${colour.name}`}>
                <defs>
                  <linearGradient id="round"><stop stopColor="#000" stopOpacity=".28" /><stop offset=".3" stopColor="#fff" stopOpacity=".12" /><stop offset=".62" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".32" /></linearGradient>
                </defs>
                <ellipse cx="156" cy="364" rx="104" ry="11" fill="#2a1208" opacity=".28" />
                {['fill', 'shade'].map((layer) => <path key={layer} d="M52 74h196l-25 284q-1 8-9 8H86q-8 0-9-8Z" fill={layer === 'fill' ? colour.hex : 'url(#round)'} />)}
                {['fill', 'shade'].map((layer) => <path key={layer} d="M66 20h168q8 0 9 8l3 22h6q7 0 7 7v11q0 7-7 7H48q-7 0-7-7V57q0-7 7-7h6l3-22q1-8 9-8Z" fill={layer === 'fill' ? '#fff7ea' : 'url(#round)'} />)}
                <g transform="translate(106 128) scale(.88)" color={colour.fg}><SavanaMark raw /></g>
                <text x="150" y="284" textAnchor="middle" fill={colour.fg} fontSize="42" letterSpacing="-1.4" className={s.svgName}>Savana</text>
              </svg>
              <div className={s.controls}><h2>To go</h2>{grounds('Colour of the cup')}</div>
            </div>
            <div className={s.street}>
              <Sign />
            </div>
            <div className={s.loyalty}>
              <div className={s.stamps} role="group" aria-label="Loyalty card, ten coffees">
                {Array.from({ length: 10 }, (_, index) => (
                  <button key={index} type="button" aria-label={`Coffee ${index + 1}`} aria-pressed={index < stamps} style={{ '--wait': Math.max(0, index - had) } as React.CSSProperties} onClick={() => stamp(index + 1 === stamps ? index : index + 1)}><SavanaMark /></button>
                ))}
              </div>
              <p aria-live="polite"><b>{stamps === 10 ? 'This one is ours.' : stamps === 9 ? 'The next one is free.' : 'The tenth is ours.'}</b>{stamps === 10 ? <button type="button" onClick={() => stamp(0)}>Take a new card</button> : 'Tap a cup to stamp the card.'}</p>
            </div>
            <div className={s.invite}><SavanaMark /><p><b>Sip, guess, win a bag</b>Saturday tasting, 10:00<br />Saramaccastraat 00</p></div>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <SavanaMark />
        <p>In the folder: the logo as PNG and SVG, this document as PDF, the moodboard and the mockups.</p>
        <p>Savana Coffee<br />Saramaccastraat 00, Paramaribo<br />Monday to Saturday, 07:00 to 18:00</p>
        <a href="#logo">Download the mark</a>
      </footer>
      <DemoOutro />
    </div>
  )
}
