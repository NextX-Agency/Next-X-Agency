'use client'

import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { DemoDialog } from '../_components/DemoDialog'
import { DemoMap } from '../_components/DemoMap'
import { DemoOutro } from '../_components/DemoOutro'
import { showResult } from '../_components/showResult'
import { change, countOf, days, hours, menu, openStatus, priceOf, tableTimes, totalOf, type Order } from './slip'
import s from './warung.module.css'

/** The minute it is in Paramaribo, or null while the server renders. */
const subscribe = (tick: () => void) => {
  const timer = setInterval(tick, 30_000)
  return () => clearInterval(timer)
}
const paramariboMinute = () => Math.floor((Date.now() - 3 * 3_600_000) / 60_000)

const sambal = ['No sambal', 'A little sambal', 'Sambal like grandmother']
const photos = menu.flatMap((group) => group.dishes).filter((dish) => dish[3])

/** What is added to the paper opens a place for itself, and closes it again when it goes. */
const fold = { initial: { gridTemplateRows: '0fr', opacity: 0 }, animate: { gridTemplateRows: '1fr', opacity: 1 }, exit: { gridTemplateRows: '0fr', opacity: 0 } }

function Stepper({ dish, count, onChange }: { dish: string; count: number; onChange: (by: number) => void }) {
  return (
    <span className={s.stepper}>
      {count > 0 && <><button type="button" aria-label={`One ${dish} less`} onClick={() => onChange(-1)}>−</button><output key={count} aria-label={`${dish} on your slip`}>{count}</output></>}
      <button type="button" aria-label={`Add ${dish}`} onClick={() => onChange(1)}>+</button>
    </span>
  )
}

export default function WarungIndahPage() {
  const minute = useSyncExternalStore<number | null>(subscribe, paramariboMinute, () => null)
  const status = minute === null ? null : openStatus(minute)
  const [lifted, setLifted] = useState(false)
  const [order, setOrder] = useState<Order>({})
  const [heat, setHeat] = useState(1)
  const [reading, setReading] = useState<'open' | 'closing' | false>(false)
  const [guests, setGuests] = useState(2)
  const [day, setDay] = useState('Friday')
  const [time, setTime] = useState('19:00')
  const [name, setName] = useState('')
  const [booked, setBooked] = useState(false)

  const count = countOf(order)
  const add = (dish: string, by: number) => { setOrder((now) => change(now, dish, by)); setBooked(false) }
  const times = tableTimes(day)
  const down = status !== null && !status.open && !lifted

  // The slip on a phone drops away before its dialog is gone.
  useEffect(() => {
    if (reading !== 'closing') return
    const timer = setTimeout(() => setReading(false), 240)
    return () => clearTimeout(timer)
  }, [reading])
  const move = { duration: useReducedMotion() ? 0 : 0.4, ease: [0.2, 0.7, 0.1, 1] as const }

  const slip = (
    <div className={s.slip} data-tap={count ? count % 2 : undefined}>
      <p className={s.slipName}>Warung Indah</p>
      <AnimatePresence initial={false}>
        {count === 0 && <motion.div key="empty" className={s.fold} {...fold} transition={move}><div><p className={s.empty}>Nothing on your slip yet. Tap + next to a dish.</p></div></motion.div>}
        {count > 0 && <motion.div key="order" className={s.fold} {...fold} transition={move}><div>
          <ul>
            <AnimatePresence initial={false}>
              {Object.entries(order).map(([dish, number]) => (
                <motion.li key={dish} className={s.fold} {...fold} transition={move}><div><span>{dish}</span><Stepper dish={dish} count={number} onChange={(by) => add(dish, by)} /><b key={number}>{number * priceOf(dish)}</b></div></motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <label className={s.heat}><span>{sambal[heat]}</span><input type="range" min={0} max={2} step={1} value={heat} aria-label="Sambal" aria-valuetext={sambal[heat]} onChange={(event) => setHeat(Number(event.target.value))} /></label>
          <p className={s.total}><span>Together</span><b key={totalOf(order)}>SRD {totalOf(order)}</b></p>
          <a href="#book" onClick={() => setReading(false)}>Take it to a table</a>
          <p className={s.how}>You pay at the counter. For take-away, call and read out your slip.</p>
        </div></motion.div>}
      </AnimatePresence>
    </div>
  )

  return (
    <div className={s.site} id="top" data-slip={count > 0 || undefined}>
      <header className={s.front}>
        <div className={s.awning} aria-hidden="true" />
        <nav aria-label="Warung Indah">
          <a href="#menu">Menu</a><a href="#find">Hours and map</a><a href="#book">Book a table</a>
        </nav>
        <p className={s.status} data-open={status?.open ?? false} aria-live="polite">{status?.text ?? 'Tuesday to Sunday'}</p>
      </header>

      <main>
        <section className={s.hero}>
          <div className={s.sign}>
            <h1>Warung Indah</h1>
            <p>Roti, saoto and pom from one small kitchen in Blauwgrond.</p>
          </div>
          <div className={s.plate} data-down={down || undefined}>
            <Image src="/demo-assets/warung-roti-table.webp" alt="Roti with chicken masala, potato and yardlong beans" fill priority sizes="100vw" />
            <div className={s.steam} aria-hidden="true"><i /><i /><i /></div>
            <div className={s.shutter} aria-hidden={!down}>
              <p>The pans are resting</p>
              <button type="button" tabIndex={down ? 0 : -1} onClick={() => setLifted(true)}>Look inside</button>
            </div>
            <button type="button" className={s.today} onClick={() => { add('Roti kip', 1); document.getElementById('menu')?.scrollIntoView() }}>Roti kip <b>SRD 165</b><span>Put it on my slip</span></button>
          </div>
        </section>

        <section id="menu" className={s.menu}>
          <div className={s.menuHead}><h2>Menu</h2><p>Tap + and your order writes itself on the slip.</p></div>
          <div className={s.table}>
            <div className={s.columns}>
              {menu.map((group) => (
                <div key={group.title}>
                  <h3>{group.title}</h3>
                  <ul>
                    {group.dishes.map(([dish, what, price]) => (
                      <li key={dish} data-on={order[dish] ? '' : undefined}><div><p><b>{dish}</b><i aria-hidden="true" /><b>{price}</b></p><p>{what}</p></div><Stepper dish={dish} count={order[dish] ?? 0} onChange={(by) => add(dish, by)} /></li>
                    ))}
                  </ul>
                </div>
              ))}
              <p className={s.small}>Prices in SRD. Sambal is free. Ask for it mild if you are not sure.</p>
            </div>
            <aside className={s.side} aria-label="Your slip">{slip}</aside>
          </div>
        </section>

        <section className={s.photos} aria-label="From the kitchen">
          {photos.map(([dish, , price, photo]) => (
            <button key={dish} type="button" data-on={order[dish] ? '' : undefined} aria-label={`Add ${dish}, SRD ${price}`} onClick={() => add(dish, 1)}>
              <Image src={`/demo-assets/warung-${photo}.webp`} alt="" fill sizes="(min-width: 700px) 25vw, 60vw" /><span>{dish}<b>{order[dish] ? `${order[dish]} on your slip` : price}</b></span>
            </button>
          ))}
        </section>

        <section id="find" className={s.find}>
          <div className={s.hours}>
            <h2>We cook when</h2>
            <table><tbody>
              {[1, 2, 3, 4, 5, 6, 0].map((index) => (
                <tr key={index} data-today={status?.day === index || undefined}><th scope="row">{days[index]}</th><td>{hours[index] ? `${hours[index]![0]}:00 – ${hours[index]![1]}:00` : 'Closed'}</td></tr>
              ))}
            </tbody></table>
          </div>
          <div className={s.map}><DemoMap street="J.S. Greenstraat" crossing="Rahemalweg" place="Warung Indah" /></div>
        </section>

        <section id="book" className={s.book}>
          {booked ? (
            <div role="status" ref={showResult}>
              <h2>See you {day}, {name.trim()}</h2>
              <p>A table for {guests} at {time}.{count > 0 && ` We know what you want: ${Object.entries(order).map(([dish, number]) => `${number} × ${dish.toLowerCase()}`).join(', ')}, ${sambal[heat].toLowerCase()}.`} This is a demo, so no table is really waiting.</p>
              <button type="button" onClick={() => setBooked(false)}>Change the booking</button>
            </div>
          ) : (
            <form onSubmit={(event) => { event.preventDefault(); setBooked(true) }}>
              <h2>Keep a table for us</h2>
              <p className={s.sentence}>
                <span>We are with
                  <span className={s.guests}>
                    <button type="button" aria-label="One guest less" disabled={guests === 1} onClick={() => setGuests(guests - 1)}>−</button>
                    <output key={guests} aria-label="Guests">{guests}</output>
                    <button type="button" aria-label="One guest more" disabled={guests === 12} onClick={() => setGuests(guests + 1)}>+</button>
                  </span></span>{' '}
                <label>on <select value={day} onChange={(event) => { setDay(event.target.value); if (!tableTimes(event.target.value).includes(time)) setTime('19:00') }}>{days.filter((_, index) => hours[index]).map((item) => <option key={item}>{item}</option>)}</select></label>{' '}
                <label>at <select value={time} onChange={(event) => setTime(event.target.value)}>{times.map((item) => <option key={item}>{item}</option>)}</select></label>{' '}
                <label>under the name <input value={name} onChange={(event) => setName(event.target.value)} required pattern=".*\S.*" title="Your name" maxLength={24} autoComplete="name" placeholder="your name" /></label>
              </p>
              {count > 0 && <p className={s.along}>Your slip goes along: {count} {count === 1 ? 'dish' : 'dishes'}, SRD {totalOf(order)}. We start cooking when you walk in.</p>}
              <button type="submit">Book the table</button>
            </form>
          )}
        </section>
      </main>

      <AnimatePresence>
        {count > 0 && <motion.button type="button" className={s.bar} initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={move} onClick={() => setReading('open')}><span key={count}>{count}</span>Your slip<b key={totalOf(order)}>SRD {totalOf(order)}</b></motion.button>}
      </AnimatePresence>
      {reading && <DemoDialog label="Your slip" className={`${s.dialog} ${reading === 'closing' ? s.closing : ''}`} onClose={() => setReading('closing')}>{slip}<button type="button" className={s.close} onClick={() => setReading('closing')}>Back to the menu</button></DemoDialog>}

      <footer className={s.footer}>
        <p className={s.footName}>Warung Indah</p>
        <address>J.S. Greenstraat 00, Blauwgrond, Paramaribo<br />Call or WhatsApp 000-0000</address>
        <p>Take-away is ready in 20 minutes. Bring your own container and get a free dawet.</p>
        <div className={s.awning} aria-hidden="true" />
      </footer>
      <DemoOutro />
    </div>
  )
}
