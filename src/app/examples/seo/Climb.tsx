import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion'
import Image from 'next/image'
import { rankAt, searches, weeks, type Search } from './data'
import s from './seo.module.css'

const row = 4.25
const pageGap = 2.75
/** Room above a place in rem: every ten results a new page begins. Halfway between two places is halfway between their rooms. */
const top = (place: number) => {
  const above = Math.floor(place - 1)
  return (place - 1) * row + (Math.floor(above / 10) + (above % 10 === 9 ? place - 1 - above : 0)) * pageGap
}

const others = [
  ['The ten best places to eat', 'eatlist.example'], ['Recipe: ready in an hour', 'homerecipes.example'], ['Menu and prices', 'cornerkitchen.example'],
  ['Where to eat this weekend', 'weekendpaper.example'], ['Photos and reviews', 'tasteboard.example'], ['Order online', 'quickbite.example'],
  ['Forum: who knows a good one?', 'foodforum.example'], ['Restaurants on the map', 'foodmap.example'], ['Delivery within the hour', 'bikemeals.example'],
  ['Catering for every party', 'partytable.example'], ['Opening hours and route', 'cityguide.example'], ['Video: how it is made', 'cookvideo.example'],
]
const deepest = Math.max(...searches.flatMap((search) => search.rank)) + 4

/** One of the other results. It makes room exactly as fast as Warung Indah passes it. */
function Other({ index, place }: { index: number; place: MotionValue<number> }) {
  const [title, domain] = others[index % others.length]
  const slot = useTransform(place, (now) => index + 1 + Math.min(1, Math.max(0, index + 2 - now)))
  const y = useTransform(slot, (now) => `${top(now)}rem`)
  const number = useTransform(slot, (now) => Math.round(now))
  return <motion.div className={s.other} style={{ y }}><motion.b>{number}</motion.b><p><span>{domain}</span>{title}</p></motion.div>
}

/** The result page. Warung Indah climbs through the weeks and the page moves along with it. */
export function Climb({ search, week, at }: { search: Search; week: number; at: MotionValue<number> }) {
  const goal = useTransform(at, (now) => rankAt(search, now))
  const climbing = useSpring(goal, { stiffness: 120, damping: 24, mass: 0.8 })
  const place = useReducedMotion() ? goal : climbing
  // From place three down the card stays where it is and the page moves behind it.
  const ours = useTransform(place, (now) => Math.min(row * 2, top(now)))
  const list = useTransform(place, (now) => Math.min(0, row * 2 - top(now)))
  const number = useTransform(place, (now) => Math.round(now))
  const oursY = useMotionTemplate`${ours}rem`
  const listY = useMotionTemplate`${list}rem`
  return (
    <div className={s.window} role="img" aria-label={`Google on ${weeks[week]}, search “${search.word}”: Warung Indah is in place ${search.rank[week]}`}>
      <motion.div className={s.list} style={{ y: listY }}>
        {[2, 3, 4, 5].map((page) => <p key={page} className={s.pageMark} style={{ transform: `translateY(${top((page - 1) * 10 + 1) - pageGap}rem)` }}>Page {page}</p>)}
        {Array.from({ length: deepest }, (_, index) => <Other key={index} index={index} place={place} />)}
      </motion.div>
      <motion.div className={s.ours} style={{ y: oursY }}>
        <motion.b>{number}</motion.b>
        <p key={search.word}><span>warungindah.example{search.page && ` › ${search.page}`}</span>{search.title}</p>
        <Image key={search.photo} src={`/demo-assets/${search.photo}.webp`} alt="" width={96} height={96} />
      </motion.div>
    </div>
  )
}
