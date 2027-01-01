'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useLayoutEffect, useRef, useState } from 'react'
import { SavanaMark } from '../_components/SavanaMark'
import { ads, Photo } from './art'
import s from './ads.module.css'

export type View = 'grid' | 'story' | number
const heart = 'M12 20.5C5.5 15.5 2.5 12.2 2.5 8.4A4.9 4.9 0 0 1 12 6.3a4.9 4.9 0 0 1 9.5 2.1c0 3.8-3 7.1-9.5 12.1Z'
const newest = ads.map((ad, index) => ({ ...ad, index })).reverse()
const month = (day: string) => `${day.split(' ')[1]} March`
const picture = (screen: HTMLElement | null, post: number) => screen?.querySelector<HTMLElement>(`[data-post="${post}"]`)

/** The month as a follower sees it: the profile, the posts underneath each other and the story. */
export function Phone({ view, setView }: { view: View; setView: React.Dispatch<React.SetStateAction<View>> }) {
  const [liked, setLiked] = useState<number[]>([])
  const [seen, setSeen] = useState(false)
  const [hearts, setHearts] = useState({ post: -1, count: 0 })
  const screen = useRef<HTMLDivElement>(null)
  const calm = useReducedMotion()
  /** The picture that was tapped and where it was, so it can grow from there and shrink back to it. */
  const left = useRef<{ post: number; box: DOMRect } | null>(null)

  const go = (post: number, next: View) => {
    const box = picture(screen.current, post)?.getBoundingClientRect()
    left.current = box ? { post, box } : null
    setView(next)
  }
  const toGrid = () => {
    const box = screen.current!.getBoundingClientRect()
    const inView = newest.find((ad) => picture(screen.current, ad.index)!.getBoundingClientRect().bottom > box.top + box.height / 3)
    go((inView ?? newest[newest.length - 1]).index, 'grid')
  }

  useLayoutEffect(() => {
    if (typeof view === 'number') {
      const post = picture(screen.current, view)?.closest('article')
      if (post) screen.current!.scrollTop = post.offsetTop - 56
    }
    const from = left.current
    left.current = null
    const tile = from && picture(screen.current, from.post)
    if (!tile || calm) return
    const to = tile.getBoundingClientRect()
    tile.animate([
      { transformOrigin: '0 0', transform: `translate(${from.box.left - to.left}px, ${from.box.top - to.top}px) scale(${from.box.width / to.width})`, opacity: 1, zIndex: 2 },
      { transformOrigin: '0 0', transform: 'none', opacity: 1, zIndex: 2 },
    ], { duration: 460, easing: 'cubic-bezier(0.3, 0.7, 0.1, 1)' })
  }, [view, calm])

  // The story may still be closing when somebody has already opened a post.
  const closeStory = () => { setSeen(true); setView((now) => (now === 'story' ? 'grid' : now)) }
  const like = (index: number) => {
    setHearts({ post: index, count: hearts.count + 1 })
    setLiked((now) => (now.includes(index) ? now : [...now, index]))
  }

  // It opens out of the profile photo and closes back into it.
  const circle = (size: number) => `circle(${size}% at 3.73rem 4.13rem)`
  const story = (
    <motion.div key="story" className={s.screen} data-story="true" initial={{ clipPath: circle(7.5) }} animate={{ clipPath: circle(130) }} exit={{ clipPath: circle(7.5) }} transition={{ duration: calm ? 0 : 0.5, ease: [0.5, 0, 0.1, 1] }}>
      <button type="button" className={s.story} aria-label="Story: Too hot for hot coffee? Iced Savana, SRD 95. Close the story" onClick={closeStory}>
        <Photo name="savana-iced.webp" /><b>Too hot for hot coffee?</b><span>Iced Savana, SRD 95</span>
        <i><i onAnimationEnd={closeStory} /></i>
        <small><SavanaMark />Savana Coffee</small>
      </button>
      <p>Tap to close</p>
    </motion.div>
  )

  if (typeof view !== 'number') return (
    <>
    <div className={s.screen} key="grid" ref={screen} inert={view === 'story'}>
      <div className={s.who}>
        <button type="button" className={s.avatar} data-seen={seen} aria-label="Open the story" onClick={() => setView('story')}><SavanaMark /></button>
        <dl><div><dt>posts</dt><dd>8</dd></div><div><dt>followers</dt><dd>2,318</dd></div></dl>
        <p><b>Savana Coffee</b>Roasted on the Saramaccastraat, Paramaribo. Monday to Saturday from 07:00.</p>
      </div>
      <ul className={s.wall}>
        {newest.map((ad) => <li key={ad.title}><button type="button" aria-label={`Open ${ad.title}, ${month(ad.day)}`} onClick={() => go(ad.index, ad.index)}><span className={s.art} data-post={ad.index} aria-hidden="true">{ad.art}</span></button></li>)}
      </ul>
    </div>
    <AnimatePresence>{view === 'story' && story}</AnimatePresence>
    </>
  )

  return (
    <div className={s.screen} data-feed="true" key="feed" ref={screen} tabIndex={0} role="region" aria-label="Posts of Savana Coffee">
      <div className={s.top}><button type="button" onClick={toGrid}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>All posts</button></div>
      {newest.map((ad) => {
        const on = liked.includes(ad.index)
        return (
          <article key={ad.title}>
            <p className={s.by}><i><SavanaMark /></i><b>Savana Coffee</b></p>
            <div className={s.art} data-post={ad.index} data-tall={ad.tall} role="img" aria-label={ad.title} onDoubleClick={() => like(ad.index)}>{ad.art}{hearts.post === ad.index && <svg key={hearts.count} className={s.pop} onAnimationEnd={() => setHearts((now) => ({ ...now, post: -1 }))} viewBox="0 0 24 24" aria-hidden="true"><path d={heart} /></svg>}</div>
            <button type="button" className={s.like} aria-pressed={on} aria-label={`Like ${ad.title}`} onClick={() => (on ? setLiked(liked.filter((id) => id !== ad.index)) : like(ad.index))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={heart} /></svg><span>{ad.likes + (on ? 1 : 0)} likes</span></button>
            <p>{ad.caption}</p>
            <time>{month(ad.day)}</time>
          </article>
        )
      })}
    </div>
  )
}
