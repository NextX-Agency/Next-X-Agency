'use client'

import Image from 'next/image'
import { useState, useSyncExternalStore } from 'react'
import { DemoMap } from '../_components/DemoMap'
import { DemoOutro } from '../_components/DemoOutro'
import s from './warung.module.css'

const menu = [
  { title: 'Roti', dishes: [['Roti kip', 'Chicken masala, potato, yardlong beans, egg', 165], ['Roti lam', 'Slow-cooked lamb, potato, yardlong beans', 210], ['Vegetarian roti', 'Pumpkin, potato, yardlong beans, egg', 140]] },
  { title: 'Javanese', dishes: [['Saoto', 'Clear chicken soup, rice, bean sprouts, crispy potato', 120], ['Nasi goreng', 'Fried rice, sweet soy chicken, fried plantain', 150], ['Bami goreng', 'Fried noodles, sweet soy chicken, pickle', 150], ['Petjel', 'Steamed vegetables with peanut sauce', 95]] },
  { title: 'Creole', dishes: [['Moksi alesi', 'Rice cooked with salted meat, chicken and coconut', 170], ['Pom', 'Oven dish of pomtayer and chicken, on bread or with rice', 135]] },
  { title: 'Drinks and sweet', dishes: [['Dawet', 'Coconut milk, lemongrass syrup, ice', 55], ['Ginger beer', 'Made here. It bites.', 45], ['Bojo', 'Cassava and coconut cake', 50]] },
] as const

/** Opening hours in Paramaribo (UTC-3 all year). Index 0 is Sunday. */
const hours: ([number, number] | null)[] = [[16, 22], null, [11, 21], [11, 21], [11, 21], [11, 23], [11, 23]]
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** The day and minute it is in Paramaribo, or null while the server renders. */
const subscribe = (tick: () => void) => {
  const timer = setInterval(tick, 30_000)
  return () => clearInterval(timer)
}
const paramariboMinute = () => Math.floor((Date.now() - 3 * 3_600_000) / 60_000)

function openStatus(minute: number) {
  const now = new Date(minute * 60_000)
  const day = now.getUTCDay()
  const today = hours[day]
  const time = now.getUTCHours()
  if (today && time >= today[0] && time < today[1]) return { day, open: true, text: `Open now, until ${today[1]}:00` }
  if (today && time < today[0]) return { day, open: false, text: `Opens today at ${today[0]}:00` }
  let next = (day + 1) % 7
  while (!hours[next]) next = (next + 1) % 7
  return { day, open: false, text: `Closed now, opens ${days[next]} at ${hours[next]![0]}:00` }
}

const board = [
  { name: 'Saoto', image: '/demo-assets/warung-saoto.webp' },
  { name: 'Nasi goreng', image: '/demo-assets/warung-nasi.webp' },
  { name: 'Pom', image: '/demo-assets/warung-pom.webp' },
  { name: 'Dawet', image: '/demo-assets/warung-dawet.webp' },
]

export default function WarungIndahPage() {
  const minute = useSyncExternalStore<number | null>(subscribe, paramariboMinute, () => null)
  const status = minute === null ? null : openStatus(minute)
  const [guests, setGuests] = useState(2)
  const [changing, setChanging] = useState(false)
  const [booked, setBooked] = useState<{ day: string; time: string; name: string } | null>(null)

  return (
    <div className={s.site} id="top">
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
          <div className={s.plate}>
            <Image src="/demo-assets/warung-roti-table.webp" alt="Roti with chicken masala, potato and yardlong beans" fill priority sizes="100vw" />
          </div>
          <a href="#menu" className={s.today}>Today: roti kip <b>SRD 165</b></a>
        </section>

        <section id="menu" className={s.menu}>
          <h2>Menu</h2>
          <div className={s.columns}>
            {menu.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.dishes.map(([name, what, price]) => (
                    <li key={name}><p><b>{name}</b><i aria-hidden="true" /><b>{price}</b></p><p>{what}</p></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className={s.small}>Prices in SRD. Sambal is free. Ask for it mild if you are not sure.</p>
        </section>

        <section className={s.photos} aria-label="From the kitchen">
          {board.map((dish) => <figure key={dish.name}><Image src={dish.image} alt={dish.name} fill sizes="(min-width: 700px) 25vw, 50vw" /><figcaption>{dish.name}</figcaption></figure>)}
        </section>

        <section id="find" className={s.find}>
          <div className={s.hours}>
            <h2>We cook when</h2>
            <table><tbody>
              {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                <tr key={day} data-today={status?.day === day || undefined}><th scope="row">{days[day]}</th><td>{hours[day] ? `${hours[day]![0]}:00 – ${hours[day]![1]}:00` : 'Closed'}</td></tr>
              ))}
            </tbody></table>
          </div>
          <div className={s.map}><DemoMap street="J.S. Greenstraat" crossing="Rahemalweg" place="Warung Indah" /></div>
        </section>

        <section id="book" className={s.book}>
          {booked && !changing ? (
            <div role="status">
              <h2>See you {booked.day}, {booked.name}</h2>
              <p>A table for {guests} at {booked.time}. This is a demo, so no table is really waiting.</p>
              <button type="button" onClick={() => setChanging(true)}>Change the booking</button>
            </div>
          ) : (
            <form onSubmit={(event) => {
              event.preventDefault()
              const data = new FormData(event.currentTarget)
              setBooked({ day: String(data.get('day')), time: String(data.get('time')), name: String(data.get('name')) })
              setChanging(false)
            }}>
              <h2>Keep a table for us</h2>
              <p className={s.sentence}>
                <span>We are with
                  <span className={s.stepper}>
                    <button type="button" aria-label="One guest less" disabled={guests === 1} onClick={() => setGuests(guests - 1)}>−</button>
                    <output aria-label="Guests">{guests}</output>
                    <button type="button" aria-label="One guest more" disabled={guests === 12} onClick={() => setGuests(guests + 1)}>+</button>
                  </span></span>{' '}
                <label>on <select name="day" defaultValue={booked?.day ?? 'Friday'}>{days.filter((_, index) => hours[index]).map((day) => <option key={day}>{day}</option>)}</select></label>{' '}
                <label>at <select name="time" defaultValue={booked?.time ?? '19:00'}><option>17:00</option><option>18:00</option><option>19:00</option><option>20:00</option></select></label>{' '}
                <label>under the name <input name="name" defaultValue={booked?.name} required autoComplete="name" placeholder="your name" /></label>
              </p>
              <button type="submit">Book the table</button>
            </form>
          )}
        </section>
      </main>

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
