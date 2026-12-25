'use client'

import Image from 'next/image'
import { useState } from 'react'
import { DemoOutro } from '../_components/DemoOutro'
import s from './audit.module.css'

const findings = [
  { title: 'The price is the palest thing on the page', level: 'High', text: 'Light grey on white, under a red sticker. You read the discount before you know what it costs.', fix: 'Price directly under the name, in the darkest colour.', effort: 'An hour', screen: 'Product page' },
  { title: 'Delivery costs show up at the last step', level: 'High', text: 'The product page only says “excl. delivery”. The amount appears after you have typed your address.', fix: 'Delivery cost and day next to the price.', effort: 'A day', screen: 'Product page' },
  { title: 'The chat bubble covers the buy button', level: 'High', text: 'On a phone the button sits at the bottom right, exactly where the bubble floats.', fix: 'One full-width button that stays in view. Chat moves to the menu.', effort: 'Half a day', screen: 'Product page' },
  { title: 'Sold-out colours look available', level: 'Medium', text: 'You only hear that Blue is gone after pressing buy.', fix: 'Cross out what is sold out and say when it returns.', effort: 'Half a day', screen: 'Product page' },
  { title: 'The name shouts and gets cut off', level: 'Low', text: 'All capitals with a stock code in front. The part that matters falls away.', fix: 'Write names the way people say them.', effort: 'Two hours', screen: 'Catalogue' },
]

function Before({ active, onPin }: { active?: number; onPin?: (index: number) => void }) {
  // Mouse shortcut only: the list next to the phone holds the same five as real buttons.
  const pin = (n: number) => onPin && <i className={s.pin} data-active={active === n - 1} aria-hidden="true" onClick={() => onPin(n - 1)}>{n}</i>
  return (
    <div className={s.old}>
      <p className={s.oldTop}><b>shopplaza</b><span>MENU</span></p>
      <p className={s.oldPromo}>MEGA DEALS! FREE GIFT! CLICK HERE!</p>
      <div className={s.shot}><Image src="/demo-assets/tech-headphones.jpg" alt="" fill sizes="22rem" /><em>-20%!!</em></div>
      <p className={s.oldName}>{pin(5)}SKU-88213 NORDA WIRELESS HEADPH...</p>
      <p className={s.oldPrice}>{pin(1)}SRD 1.899,00 <s>2.375,00</s></p>
      <p className={s.oldSmall}>{pin(2)}*excl. delivery, see terms</p>
      <p className={s.oldColours}>{pin(4)}<span>Black</span><span>Blue</span><span>Sand</span></p>
      <p className={s.oldTabs}><span>Description</span><span>Specs</span><span>Reviews</span><span>Q&amp;A</span></p>
      <p className={s.oldText}>Experience the ultimate in premium sound with cutting-edge technology for every lifestyle...</p>
      <p className={s.oldBuy}>{pin(3)}<span>Add to cart</span><i className={s.bubble} /></p>
    </div>
  )
}

function After() {
  return (
    <div className={s.new}>
      <p className={s.newTop}><b>ShopPlaza</b><span>Search</span><span>Cart</span></p>
      <div className={s.shot}><Image src="/demo-assets/tech-headphones.jpg" alt="" fill sizes="22rem" /></div>
      <div className={s.newBody}>
        <p className={s.newName}>Norda wireless headphones</p>
        <p className={s.newPrice}>SRD 1,899 <s>SRD 2,375</s></p>
        <p>Delivered in Paramaribo tomorrow for SRD 75, or pick it up for free.</p>
        <p className={s.newColours}><span>Black</span><span>Sand</span><s>Blue</s></p>
        <p className={s.newSmall}>Blue is back around 14 June</p>
        <p className={s.newSpec}><span>30 hours on one charge</span><span>Folds flat, 250 g</span></p>
      </div>
      <p className={s.newBuy}>Add to cart</p>
    </div>
  )
}

export default function ShopPlazaPage() {
  const [pos, setPos] = useState(50)
  const [active, setActive] = useState(0)
  const pick = (index: number) => { setActive(index); document.getElementById(`finding-${index}`)?.scrollIntoView({ block: 'nearest' }) }
  const [done, setDone] = useState<number[]>([])

  return (
    <div className={s.site} id="top">
      <header className={s.header}><a href="#top">ShopPlaza, UX audit</a><nav aria-label="Report"><a href="#findings">Findings</a><a href="#compare">Before and after</a><a href="#plan">Plan</a><a href="#call">Call</a></nav></header>

      <main>
        <section className={s.intro}>
          <h1>Five reasons people leave the cart behind</h1>
          <p>We bought a pair of headphones at ShopPlaza on an ordinary phone and wrote down every moment we hesitated. These five cost the most.</p>
        </section>

        <section id="findings" className={s.findings} aria-label="Findings">
          <div className={s.stage}><div className={s.device}><Before active={active} onPin={pick} /></div></div>
          <ol>
            {findings.map((item, index) => (
              <li key={item.title} id={`finding-${index}`} data-active={active === index}>
                <button type="button" aria-expanded={active === index} onClick={() => setActive(index)}><i data-level={item.level} aria-hidden="true">{index + 1}</i><span>{item.title}</span></button>
                {active === index && <div><p>{item.text}</p><p><b>Do this:</b> {item.fix}</p><p className={s.level}>{item.level} priority, {item.screen.toLowerCase()}</p></div>}
              </li>
            ))}
          </ol>
        </section>

        <section id="compare" className={s.compare}>
          <div className={s.compareText}>
            <h2>The same page, all five solved</h2>
            <p>Drag the line across the phone. Nothing was added: the same headphones, the same price, in an order that answers questions as they come up.</p>
            <div role="group" aria-label="Version">
              <button type="button" aria-pressed={pos === 0} onClick={() => setPos(0)}>Original</button>
              <button type="button" aria-pressed={pos === 100} onClick={() => setPos(100)}>Proposed</button>
            </div>
          </div>
          <div className={s.device}>
            <div className={s.wipe}>
              <div data-comparison="original" hidden={pos === 100} style={{ clipPath: `inset(0 0 0 ${pos}%)` }}><Before /></div>
              <div data-comparison="proposed" hidden={pos === 0} style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}><After /></div>
              <span className={s.line} style={{ left: `${pos}%` }} aria-hidden="true" />
              <input type="range" min="0" max="100" value={pos} aria-label="Share of the proposed design shown" onChange={(event) => setPos(Number(event.target.value))} />
            </div>
          </div>
        </section>

        <section id="plan" className={s.plan}>
          <div><h2>What to fix first</h2><p>Sorted by what it costs you against what it takes to repair. Tick off what is done.</p></div>
          <ul>
            {findings.map((item, index) => (
              <li key={item.title}>
                <label>
                  <input type="checkbox" checked={done.includes(index)} onChange={() => setDone(done.includes(index) ? done.filter((n) => n !== index) : [...done, index])} />
                  <span>{item.fix}</span><span>{item.level}</span><span>{item.effort}</span>
                </label>
              </li>
            ))}
          </ul>
          <p role="status">{done.length === findings.length ? 'All five done. Time to test again.' : `${done.length} of ${findings.length} done`}</p>
        </section>

        <section id="call" className={s.call}>
          <h2>Then we call</h2>
          <p>You get this report as a PDF, and we go through it together in half an hour: what you can do yourself, what a developer should do, and what can wait.</p>
        </section>
      </main>

      <footer className={s.footer}><p><b>Report for ShopPlaza</b></p><p>Tested on a 6.1 inch phone over mobile data</p><p>Product page, cart and checkout</p></footer>
      <DemoOutro />
    </div>
  )
}
