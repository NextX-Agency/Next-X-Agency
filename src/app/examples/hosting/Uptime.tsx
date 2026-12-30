'use client'

import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Site } from './data'
import s from './hosting.module.css'

const last = 29

/** Thirty days. Drag, tap or use the arrow keys to read one of them. */
export function Uptime({ site }: { site: Site }) {
  const marked = Object.keys(site.events).map(Number)
  const [day, setDay] = useState(marked[marked.length - 1] ?? last)
  const down = marked.some((index) => site.events[index].down)
  const ago = last - day
  const value = `${ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : `${ago} days ago`}: ${site.events[day]?.text ?? 'online all day'}`

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    setDay(Math.min(last, Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * 30))))
  }
  const key = (event: KeyboardEvent) => {
    const to = { ArrowRight: day + 1, ArrowUp: day + 1, ArrowLeft: day - 1, ArrowDown: day - 1, Home: 0, End: last }[event.key]
    if (to === undefined) return
    event.preventDefault()
    setDay(Math.min(last, Math.max(0, to)))
  }

  return (
    <section id="uptime" className={s.uptime}>
      <div className={s.uptimeText}>
        <h2>{down ? '99.97' : '100'}% online in 30 days</h2>
        <p>We keep checking whether your website opens, also when you sleep. If it does not answer, you get a message.</p>
      </div>
      <div>
        <output className={s.reading}>{value}</output>
        <div className={s.days} tabIndex={0} role="slider" aria-label="Day" aria-valuemin={0} aria-valuemax={last} aria-valuenow={day} aria-valuetext={value} onPointerDown={point} onPointerMove={point} onKeyDown={key}>
          {Array.from({ length: 30 }, (_, index) => <i key={index} data-state={site.events[index] ? (site.events[index].down ? 'down' : 'slow') : 'good'} data-on={index === day} />)}
        </div>
        <div className={s.axis}><p>30 days ago</p><p>Today</p></div>
        <p className={s.legend}><span data-state="good">Online</span><span data-state="slow">Slow, lower</span><span data-state="down">Offline, lowest</span></p>
      </div>
      <div className={s.messages}>
        <h3>What you got on your phone</h3>
        <ul>{site.messages.map((message) => <li key={message.time}><b>{message.time}</b>{message.text}</li>)}</ul>
      </div>
    </section>
  )
}
