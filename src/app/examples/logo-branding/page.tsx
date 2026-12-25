'use client'

import Image from 'next/image'
import { useState } from 'react'
import { DemoOutro } from '../_components/DemoOutro'
import { SavanaMark } from '../_components/SavanaMark'
import s from './savana.module.css'

const colours = [
  { name: 'Forest', hex: '#17402C', fg: '#FFE2B8', use: 'Backgrounds, bags, the shop front', share: 50 },
  { name: 'Husk', hex: '#FFE2B8', fg: '#17402C', use: 'Labels, paper, text on Forest', share: 28 },
  { name: 'Cherry', hex: '#D8341F', fg: '#FFFFFF', use: 'One accent at a time: a price, a new roast', share: 14 },
  { name: 'Creek', hex: '#8FD0C0', fg: '#17402C', use: 'Cold drinks only', share: 8 },
]
const lockups = ['Full', 'Mark', 'Name'] as const

export default function SavanaBrandPage() {
  const [ground, setGround] = useState(1)
  const [lockup, setLockup] = useState<(typeof lockups)[number]>('Full')
  const [copied, setCopied] = useState('')
  const colour = colours[ground]

  return (
    <div className={s.site} id="top">
      <header className={s.header}>
        <a href="#top" className={s.logo}><SavanaMark />Savana</a>
        <nav aria-label="Brand document"><a href="#logo">Logo</a><a href="#colour">Colour</a><a href="#type">Type</a><a href="#mood">Moodboard</a><a href="#mockups">Mockups</a></nav>
      </header>

      <main>
        <section className={s.cover}>
          <SavanaMark className={s.coverMark} />
          <h1>Savana</h1>
          <p>The complete identity of a small coffee roaster: one logo, four colours, two typefaces and the rules to use them.</p>
        </section>

        <section id="logo" className={s.logoLab} style={{ background: colour.hex, color: colour.fg }}>
          <div className={s.stage}>
            {lockup !== 'Name' && <SavanaMark />}
            {lockup !== 'Mark' && <b>Savana</b>}
          </div>
          <div className={s.controls}>
            <div>
              <h2>The logo</h2>
              <p>An arch, like the label on the bag. In it a sun that is also the top of a cup. Try it on every colour.</p>
            </div>
            <div role="group" aria-label="Version">{lockups.map((item) => <button key={item} type="button" aria-pressed={lockup === item} onClick={() => setLockup(item)}>{item === 'Full' ? 'Mark and name' : `${item} only`}</button>)}</div>
            <div role="group" aria-label="Background">{colours.map((item, index) => <button key={item.name} type="button" aria-pressed={ground === index} onClick={() => setGround(index)}>{item.name}</button>)}</div>
            <a href="/demo-assets/savana-mark.svg" download="savana-mark.svg">Download the mark as SVG</a>
          </div>
        </section>

        <section className={s.rules}>
          <figure>
            <svg viewBox="0 0 300 260" role="img" aria-label="Clear space around the mark equals the height of the sun">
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
            <button key={item.name} type="button" style={{ background: item.hex, color: item.fg, flexGrow: item.share }}
              onClick={() => { navigator.clipboard?.writeText(item.hex).then(() => setCopied(item.hex), () => setCopied('')) }}>
              <b>{item.name}</b>
              <span>{copied === item.hex ? 'Copied' : item.hex}</span>
              <span>{item.share}% of the brand. {item.use}.</span>
            </button>
          ))}
        </section>

        <section id="type" className={s.type}>
          <div><p className={s.specimen}>Aa</p><h2>Caprasimo</h2><p>For names, prices and short lines. Never more than eight words.</p></div>
          <div><p className={`${s.specimen} ${s.plain}`}>Aa</p><h2>Hanken Grotesk</h2><p>For everything you read: labels, menus, the website and this page.</p></div>
          <blockquote>Tastes like cocoa, orange peel and a day off.</blockquote>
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
            <div className={s.card}><SavanaMark /><p><b>Savana</b>Saturday tasting, 10:00<br />Saramaccastraat 00</p></div>
            <div className={s.stamp} aria-label="Loyalty card, ten coffees">{Array.from({ length: 10 }, (_, index) => <span key={index} data-full={index < 6}><SavanaMark /></span>)}<b>The tenth is ours</b></div>
            <div className={s.signboard}><SavanaMark /><b>Savana</b></div>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <SavanaMark />
        <p>In the folder: the logo as PNG and SVG, this document as PDF, the moodboard and the mockups.</p>
        <a href="/demo-assets/savana-mark.svg" download="savana-mark.svg">Download the mark</a>
      </footer>
      <DemoOutro />
    </div>
  )
}
