import Image from 'next/image'
import { SavanaMark } from '../_components/SavanaMark'
import s from './ads.module.css'

export const themes = [
  { name: 'Shade', a: '#17402C', b: '#FFE2B8', c: '#C42916', onC: '#FFFFFF' },
  { name: 'Cherry', a: '#C42916', b: '#FFE2B8', c: '#17402C', onC: '#FFE2B8' },
  { name: 'Creek', a: '#8FD0C0', b: '#17402C', c: '#FFE2B8', onC: '#17402C' },
]
export const themeStyle = (index: number) => {
  const { a, b, c, onC } = themes[index]
  return { '--a': a, '--b': b, '--c': c, '--on-c': onC } as React.CSSProperties
}

export function Photo({ name, eager }: { name: string; eager?: boolean }) {
  return <Image src={`/demo-assets/${name}`} alt="" fill loading={eager ? 'eager' : 'lazy'} sizes="(min-width: 800px) 30vw, 90vw" />
}

/** Handfuls of Phagwa powder: a soft cloud with grains flung away from it. */
const powder = [['#e5278d', 24, 30, 30], ['#f2a100', 74, 21, 29], ['#1fa7d6', 82, 62, 25], ['#7b2fbf', 16, 74, 24], ['#3fae49', 50, 48, 23], ['#ff6a1f', 52, 88, 26]] as const
function Powder() {
  return (
    <svg viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {powder.map(([colour, x, y, r], p) => (
        <g key={colour} fill={colour}>
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={x + Math.round(Math.cos(i * 2.4 + p) * r * 0.42)} cy={y + Math.round(Math.sin(i * 2.4 + p) * r * 0.42)} r={r * (0.34 + (i % 3) * 0.09)} opacity=".72" />)}
          {Array.from({ length: 34 }, (_, i) => <circle key={`g${i}`} cx={x + Math.round(Math.cos(i * 2.4) * r * (0.8 + (i % 7) * 0.09) * 10) / 10} cy={y + Math.round(Math.sin(i * 2.4) * r * (0.8 + (i % 7) * 0.09) * 10) / 10} r={0.35 + (i % 5) * 0.32} />)}
        </g>
      ))}
    </svg>
  )
}

export const ads = [
  { day: 'Mon 1', title: 'New roast', tall: true, likes: 214, caption: 'New in the roaster since this morning. We opened the first bag at six and it is already half empty.', art: <div className={s.roast}><Photo name="savana-beans.webp" eager /><b>Cocoa,<br />orange peel,<br />a day off.</b><span>New roast<br />from today</span></div> },
  { day: 'Thu 4', title: 'Behind the bar', tall: false, likes: 168, caption: 'Rosa has the first kettle on at half past six. At seven the door opens.', art: <div className={s.bar}><div><Photo name="savana-pour.webp" /></div><b>First cup at seven.</b><SavanaMark /></div> },
  { day: 'Mon 8', title: 'Weekend offer', tall: false, likes: 391, caption: 'Two coffees for the price of one, all weekend until noon. Your neighbour counts as somebody.', art: <div className={s.offer}><b>2=1</b><p>Bring somebody.<br />This weekend until noon.</p></div> },
  { day: 'Thu 11', title: 'Your cup', tall: true, likes: 247, caption: 'One with milk, one without, one that went cold because she kept talking.', art: <div className={s.arch}><div><Photo name="savana-cup.jpg" /></div><b>Three friends, one table</b></div> },
  { day: 'Mon 15', title: 'On the menu', tall: true, likes: 325, caption: '33 degrees on the Saramaccastraat. Iced Savana, SRD 95, extra ice is free.', art: <div className={s.menu}><Photo name="savana-iced.webp" /><p><b>Iced Savana</b><span>SRD 95</span></p></div> },
  { day: 'Thu 18', title: 'Open late', tall: false, likes: 182, caption: 'On Thursdays we stay open until ten. Bring your laptop or, better, leave it at home.', art: <div className={s.late}><i /><b>Till ten</b><p>Every Thursday in March</p></div> },
  { day: 'Mon 22', title: 'Phagwa', tall: true, likes: 512, caption: 'Subh Holi! Come in with powder in your hair. We covered the chairs.', art: <div className={s.phagwa}><Powder /><b>Subh<br />Holi</b><p>Come as you are.<br />We covered the chairs.</p></div> },
  { day: 'Thu 25', title: 'Loyalty card', tall: true, likes: 203, caption: 'Nine stamps and the next one is on us. Lost your card? Rosa remembers.', art: <div className={s.loyal}><div>{Array.from({ length: 9 }, (_, i) => <SavanaMark key={i} />)}</div><b>Nine for you.<br />The tenth is ours.</b></div> },
]

export const flyers = [
  { title: 'Saturday tasting', art: <div className={s.tasting}><b>Sip.<br />Guess.<br />Win a bag.</b><p>Saturday 6 March, 10:00<br />Saramaccastraat 00</p><SavanaMark /></div> },
  { title: 'Price list for the counter', art: <div className={s.prices}><b>Coffee</b><ul>{[['Black', '55'], ['With milk', '70'], ['Iced Savana', '95'], ['Bag, 250 g', '240']].map(([name, price]) => <li key={name}><span>{name}</span><span>{price}</span></li>)}</ul><p>Prices in SRD</p></div> },
  { title: 'Breakfast', art: <div className={s.breakfast}><Photo name="savana-pastry.webp" /><b>Coffee and something warm</b><p>SRD 130 until 10:00</p></div> },
  { title: 'We are hiring', art: <div className={s.hiring}><b>Can you carry four cups?</b><p>Weekend barista, 16 hours.<br />Ask for Rosa at the bar.</p></div> },
]
