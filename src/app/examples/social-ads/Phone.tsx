'use client'

import { useEffect, useRef, useState } from 'react'
import { SavanaMark } from '../_components/SavanaMark'
import { ads, Photo } from './art'
import s from './ads.module.css'

export type View = 'grid' | 'story' | number
const heart = 'M12 20.5C5.5 15.5 2.5 12.2 2.5 8.4A4.9 4.9 0 0 1 12 6.3a4.9 4.9 0 0 1 9.5 2.1c0 3.8-3 7.1-9.5 12.1Z'
const newest = ads.map((ad, index) => ({ ...ad, index })).reverse()
const month = (day: string) => `${day.split(' ')[1]} March`

/** The month as a follower sees it: the profile, the posts underneath each other and the story. */
export function Phone({ view, setView }: { view: View; setView: (view: View) => void }) {
  const [liked, setLiked] = useState<number[]>([])
  const [seen, setSeen] = useState(false)
  const feed = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof view !== 'number' || !feed.current) return
    const post = feed.current.querySelector<HTMLElement>(`[data-post="${view}"]`)
    if (post) feed.current.scrollTop = post.offsetTop - 56
  }, [view])

  const closeStory = () => { setSeen(true); setView('grid') }
  const like = (index: number) => setLiked((now) => (now.includes(index) ? now : [...now, index]))

  if (view === 'story') return (
    <div className={s.screen} data-story="true">
      <button type="button" className={s.story} aria-label="Story: Too hot for hot coffee? Iced Savana, SRD 95. Close the story" onClick={closeStory}>
        <Photo name="savana-iced.webp" /><b>Too hot for hot coffee?</b><span>Iced Savana, SRD 95</span>
        <i><i onAnimationEnd={closeStory} /></i>
        <small><SavanaMark />Savana Coffee</small>
      </button>
      <p>Tap to close</p>
    </div>
  )

  if (view === 'grid') return (
    <div className={s.screen}>
      <div className={s.who}>
        <button type="button" className={s.avatar} data-seen={seen} aria-label="Open the story" onClick={() => setView('story')}><SavanaMark /></button>
        <dl><div><dt>posts</dt><dd>8</dd></div><div><dt>followers</dt><dd>2,318</dd></div></dl>
        <p><b>Savana Coffee</b>Roasted on the Saramaccastraat, Paramaribo. Monday to Saturday from 07:00.</p>
      </div>
      <ul className={s.wall}>
        {newest.map((ad) => <li key={ad.title}><button type="button" aria-label={`Open ${ad.title}, ${month(ad.day)}`} onClick={() => setView(ad.index)}><span className={s.art} aria-hidden="true">{ad.art}</span></button></li>)}
      </ul>
    </div>
  )

  return (
    <div className={s.screen} data-feed="true" ref={feed} tabIndex={0} role="region" aria-label="Posts of Savana Coffee">
      <div className={s.top}><button type="button" onClick={() => setView('grid')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>All posts</button></div>
      {newest.map((ad) => {
        const on = liked.includes(ad.index)
        return (
          <article key={ad.title} data-post={ad.index}>
            <p className={s.by}><i><SavanaMark /></i><b>Savana Coffee</b></p>
            <div className={s.art} data-tall={ad.tall} role="img" aria-label={ad.title} onDoubleClick={() => like(ad.index)}>{ad.art}{on && <svg className={s.pop} viewBox="0 0 24 24" aria-hidden="true"><path d={heart} /></svg>}</div>
            <button type="button" className={s.like} aria-pressed={on} aria-label={`Like ${ad.title}`} onClick={() => (on ? setLiked(liked.filter((id) => id !== ad.index)) : like(ad.index))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={heart} /></svg><span>{ad.likes + (on ? 1 : 0)} likes</span></button>
            <p>{ad.caption}</p>
            <time>{month(ad.day)}</time>
          </article>
        )
      })}
    </div>
  )
}
