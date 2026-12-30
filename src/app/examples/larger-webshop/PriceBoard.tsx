'use client'

import Image from 'next/image'
import { useState } from 'react'
import { findProduct, srd } from './catalogue'
import s from './techmart.module.css'

const deals = [
  { id: 'norda-anc', short: 'headphones', line: 'Silence for the whole flight to Schiphol.', ground: '#fcd52e', ink: '#15161a' },
  { id: 'pocket-buds', short: 'earbuds', line: 'A full day of music in the pocket of your jeans.', ground: '#51207e', ink: '#ffffff' },
  { id: 'boom-mini', short: 'speaker', line: 'Falls in the pool, keeps playing.', ground: '#fc7d68', ink: '#15161a' },
  { id: 'reserve-20', short: 'power bank', line: 'For the evening the power goes out.', ground: '#9ee8c6', ink: '#15161a' },
]

/** A price like on a shelf display: every digit is a wheel. Works up to 9,999. */
function Wheels({ value, from }: { value: number; from: number }) {
  const [digits, start] = [value, from].map((price) => String(price).padStart(4, '0').split('').map(Number))
  return (
    <span className={s.wheels} data-short={value < 1000} aria-hidden="true">
      {digits.map((digit, i) => (
        <span key={i} className={s.wheel} data-thousand={i === 0}>
          <span><span style={{ '--digit': digit, '--from': start[i], '--i': i } as React.CSSProperties}>{'0123456789'.split('').map((n) => <i key={n}>{n}</i>)}</span></span>
          {i === 0 && <b>,</b>}
        </span>
      ))}
    </span>
  )
}

export function PriceBoard({ onAdd }: { onAdd: (id: string) => void }) {
  const [at, setAt] = useState(0)
  const deal = deals[at]
  const item = findProduct(deal.id)
  return (
    <section className={s.board} style={{ color: deal.ink }} aria-label="Price drops this week">
      {deals.map((one, i) => (
        <div key={one.id} className={s.ground} data-on={i === at} style={{ '--ground': one.ground } as React.CSSProperties} aria-hidden="true">
          <Image src={findProduct(one.id).image} alt="" fill priority={i === 0} sizes="(min-width: 800px) 55vw, 100vw" />
        </div>
      ))}
      <div className={s.offer} aria-live="polite">
        <h1>{item.name}</h1>
        <p>{deal.line}</p>
        <p className={s.boardPrice}>
          <small>SRD</small><Wheels value={item.price} from={findProduct(deals[0].id).was!} /><span className="sr-only">{srd(item.price)}</span>
        </p>
        <p className={s.saved}>Was <s>{srd(item.was!)}</s>, you keep <b>SRD {srd(item.was! - item.price)}</b></p>
        <div className={s.offerButtons}>
          <a href={`#/product/${item.id}`} className={s.primary}>See the {deal.short}</a>
          <button type="button" className={s.second} onClick={() => onAdd(item.id)}>Add to cart</button>
        </div>
      </div>
      <div className={s.dealTabs} role="group" aria-label="Price drops">
        {deals.map((one, i) => (
          <button key={one.id} type="button" aria-pressed={i === at} aria-label={findProduct(one.id).name} onClick={() => setAt(i)}><Image src={findProduct(one.id).image} alt="" width="96" height="96" /></button>
        ))}
      </div>
    </section>
  )
}
