import Image from 'next/image'
import type { CSSProperties } from 'react'
import { searches, weeks, type Search } from './data'
import s from './seo.module.css'

const row = 4.25
const pageGap = 2.75
/** Room above a place in rem: every ten results a new page begins. */
const top = (place: number) => (place - 1) * row + Math.floor((place - 1) / 10) * pageGap

const others = [
  ['The ten best places to eat', 'eatlist.example'], ['Recipe: ready in an hour', 'homerecipes.example'], ['Menu and prices', 'cornerkitchen.example'],
  ['Where to eat this weekend', 'weekendpaper.example'], ['Photos and reviews', 'tasteboard.example'], ['Order online', 'quickbite.example'],
  ['Forum: who knows a good one?', 'foodforum.example'], ['Restaurants on the map', 'foodmap.example'], ['Delivery within the hour', 'bikemeals.example'],
  ['Catering for every party', 'partytable.example'], ['Opening hours and route', 'cityguide.example'], ['Video: how it is made', 'cookvideo.example'],
]
const deepest = Math.max(...searches.flatMap((search) => search.rank)) + 4

/** The result page. Warung Indah moves to its place of that week and the page moves along with it. */
export function Climb({ search, week }: { search: Search; week: number }) {
  const place = search.rank[week]
  const at = (rem: number): CSSProperties => ({ transform: `translate3d(0, ${rem}rem, 0)` })
  return (
    <div className={s.window} role="img" aria-label={`Google on ${weeks[week]}, search “${search.word}”: Warung Indah is in place ${place}`}>
      <div className={s.list} style={at(-Math.max(0, top(place) - row * 2))}>
        {[2, 3, 4, 5].map((page) => <p key={page} className={s.pageMark} style={at(top((page - 1) * 10 + 1) - pageGap)}>Page {page}</p>)}
        {Array.from({ length: deepest }, (_, index) => {
          const [title, domain] = others[index % others.length]
          const slot = index + 1 < place ? index + 1 : index + 2
          return <div key={index} className={s.other} style={at(top(slot))}><b>{slot}</b><p><span>{domain}</span>{title}</p></div>
        })}
        <div className={s.ours} style={at(top(place))}>
          <b>{place}</b>
          <p><span>warungindah.example{search.page && ` › ${search.page}`}</span>{search.title}</p>
          <Image src={`/demo-assets/${search.photo}.webp`} alt="" width={96} height={96} />
        </div>
      </div>
    </div>
  )
}
