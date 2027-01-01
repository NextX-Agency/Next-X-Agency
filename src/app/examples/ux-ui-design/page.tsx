'use client'

import { animate, AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { DemoOutro } from '../_components/DemoOutro'
import { NewShop, OldShop } from './Phone'
import { delivery, fewestTaps, open, price, tap, type Reason, type Shop, type Tap, type Version } from './shop'
import s from './audit.module.css'

type Finding = { id: Reason; short: string; title: string; felt: string; text: string; fix: string; level: 'High' | 'Medium'; hours: number; old: Partial<Shop>; new: Partial<Shop> }
const findings: Finding[] = [
  { id: 'form', short: 'Form', title: 'One mistake empties the whole form', felt: 'One symbol missing, and everything you filled in is gone.', text: 'The password needs a symbol, but the shop says so afterwards. By then your address and email are gone too.', fix: 'Keep what people typed and point at the field that is still missing.', level: 'High', hours: 3, old: { screen: 'form', notice: 'form' }, new: { screen: 'checkout', filled: ['address'], notice: 'empty' } },
  { id: 'chat', short: 'Chat', title: 'The chat sits on top of the buy button', felt: 'A chat jumps open, right over the button you need.', text: 'On a phone the button is at the bottom right, exactly where the chat floats. Whoever wants to buy gets a conversation.', fix: 'One wide button that stays in view. The chat moves to the menu.', level: 'High', hours: 4, old: { colour: 'Black', notice: 'chat' }, new: {} },
  { id: 'stock', short: 'Colours', title: 'Sold-out colours look available', felt: 'Blue is sold out. You only hear it after you press.', text: 'Blue is even the colour that is selected when you arrive.', fix: 'Cross out what is sold out and say when it is back.', level: 'High', hours: 4, old: { notice: 'stock' }, new: {} },
  { id: 'delivery', short: 'Delivery', title: 'Delivery costs show up at the very end', felt: `And there is SRD ${delivery} on top for delivery, on the last screen.`, text: 'The product page says “excl. delivery” in the smallest letters of the page. The amount comes after the whole form.', fix: 'Show the delivery cost and the day next to the price.', level: 'High', hours: 8, old: { screen: 'total' }, new: {} },
  { id: 'account', short: 'Account', title: 'You have to become a member first', felt: 'You want headphones. The shop wants you to make an account.', text: 'The big button is for people who already have an account. New customers get a small link under it.', fix: 'Let people order with an address and an email, nothing more.', level: 'Medium', hours: 16, old: { screen: 'account' }, new: { screen: 'checkout' } },
]
const versions: { id: Version; label: string }[] = [{ id: 'today', label: 'The shop today' }, { id: 'repaired', label: 'Our proposal' }]
const slots = ['Thursday at 10:00', 'Thursday at 15:30', 'Friday at 9:00']
const total = `SRD ${(price + delivery).toLocaleString('en-US')}`
const week = findings.reduce((sum, item) => sum + item.hours, 0)

const count = (value: number, unit: string) => `${value} ${unit}${value === 1 ? '' : 's'}`
type Run = { taps: number; seconds: number; left: boolean }

/** What we say next to the phone after each tap. */
function comment(shop: Shop, run?: Run) {
  if (run?.left) return { reason: true, text: `You left after ${count(run.taps, 'tap')}. That is an order of ${total} ShopPlaza never hears about.` }
  if (shop.version === 'repaired') {
    if (shop.screen === 'done') return { reason: false, text: 'Ordered. The same headphones, and nothing extra at the end.' }
    if (shop.notice === 'empty') return { reason: false, text: 'It says which field is missing, and keeps the rest.' }
    if (shop.screen === 'checkout') return { reason: false, text: 'No account. Tap the two fields, we fill them in for you.' }
    return { reason: false, text: 'Same headphones. The delivery cost is on the first screen and the button says what you pay.' }
  }
  if (shop.screen === 'done') return { reason: false, text: 'You made it. Now do the same in our proposal.' }
  const now: Reason | undefined = shop.notice === 'empty' ? undefined : shop.notice ?? (shop.screen === 'account' ? 'account' : shop.screen === 'total' ? 'delivery' : undefined)
  if (now) return { reason: true, text: findings.find((item) => item.id === now)!.felt }
  if (shop.screen === 'form') return { reason: false, text: shop.failed ? 'So, once more. Tap each field, we fill it in for you.' : 'Tap each field, we fill it in for you. Then submit.' }
  if (shop.taps === 0) return { reason: false, text: 'You came for these headphones. Put them in the cart.' }
  return { reason: false, text: shop.colour === 'Blue' ? 'Pick another colour, then try again.' : 'Try the cart again.' }
}

export default function ShopPlazaPage() {
  const [shop, setShop] = useState(() => open('today'))
  const [seconds, setSeconds] = useState(0)
  const [runs, setRuns] = useState<Partial<Record<Version, Run>>>({})
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState(50)
  // The slider knows at once where it is; the line on the phone follows with a little weight.
  const edge = useMotionValue(50)
  const today = useMotionTemplate`inset(0 0 0 ${edge}%)`
  const rest = useTransform(edge, (now) => 100 - now)
  const proposal = useMotionTemplate`inset(0 ${rest}% 0 0)`
  const line = useMotionTemplate`${edge}%`
  const [round, setRound] = useState(0)
  const shake = useMotionValue(0)
  const tilt = useTransform(shake, (x) => x * 0.08)
  const calm = useReducedMotion()
  const [done, setDone] = useState<Reason[]>([])
  const [slot, setSlot] = useState('')
  const phone = useRef<HTMLDivElement>(null)

  const run = runs[shop.version]
  const running = shop.taps > 0 && !run
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => clearInterval(timer)
  }, [running])

  /** On a phone the top of a new screen can sit under the bar. */
  const showScreen = () => requestAnimationFrame(() => {
    if ((phone.current?.getBoundingClientRect().top ?? 100) < 70) phone.current?.scrollIntoView({ block: 'start' })
  })
  const start = (version: Version) => {
    setShop(open(version))
    setRound(round + 1)
    showScreen()
    setSeconds(0)
    setRuns({ ...runs, [version]: undefined })
  }
  const act = (action: Tap) => {
    const next = tap(shop, action)
    setShop(next)
    if (!calm && next.felt.length > shop.felt.length) animate(shake, 0, { type: 'spring', stiffness: 900, damping: 20, velocity: -420 })
    if (next.screen === 'done') setRuns({ ...runs, [shop.version]: { taps: next.taps, seconds, left: false } })
    if (next.screen !== shop.screen) showScreen()
    // The tapped button may be gone with its screen: keep the keyboard inside the phone.
    requestAnimationFrame(() => { if (document.activeElement === document.body) phone.current?.focus({ preventScroll: true }) })
  }
  const drag = (to: number) => { setPos(to); if (calm) edge.jump(to); else animate(edge, to, { type: 'spring', stiffness: 700, damping: 54 }) }
  const wipe = (to: number) => { setPos(to); if (calm) edge.jump(to); else animate(edge, to, { duration: 0.75, ease: [0.5, 0, 0.1, 1] }) }
  const leave = () => setRuns({ ...runs, today: { taps: shop.taps, seconds, left: true } })

  const says = comment(shop, run)
  const finding = findings[active]
  const left = findings.filter((item) => !done.includes(item.id)).reduce((sum, item) => sum + item.hours, 0)

  return (
    <div className={s.site} id="top">
      <header className={s.header}><a href="#top">ShopPlaza, UX audit</a><nav aria-label="Report"><a href="#findings">Findings</a><a href="#plan">Plan</a><a href="#call">Call</a></nav></header>

      <main>
        <section className={s.try} data-version={shop.version}>
          <div className={s.lead}>
            <h1>Try to buy these headphones</h1>
            <p>ShopPlaza loses customers between the product and the payment. Go through it yourself on this phone, then do it again in the version we propose.</p>
          </div>

          <div className={s.coach}>
            <div className={s.switch} role="group" aria-label="Which shop">
              {versions.map((item) => <button key={item.id} type="button" aria-pressed={shop.version === item.id} onClick={() => start(item.id)}>{item.label}</button>)}
            </div>
          </div>

          <div className={s.play}>
          <p className={s.says} role="status" data-reason={says.reason}><span key={says.text}>{says.text}</span></p>
          <div className={s.phone} ref={phone} tabIndex={-1} role="group" aria-label={`Phone with ${shop.version === 'today' ? 'the shop today' : 'our proposal'}`}>
            <motion.div style={{ x: shake, rotate: tilt }}>
              <div className={s.device} data-off={run?.left}>
                <div className={s.glass} inert={Boolean(run?.left)}>
                  {/* The other shop is pulled over this one, from the side it has in the comparison below. Almost 1 keeps this one in place until it is covered. */}
                  <AnimatePresence initial={false}>
                    <motion.div key={round} initial={{ clipPath: shop.version === 'today' ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} exit={{ opacity: 0.999, pointerEvents: 'none' }} transition={{ duration: calm ? 0 : 0.6, ease: [0.5, 0, 0.1, 1] }}>
                      {shop.version === 'today' ? <OldShop shop={shop} act={act} /> : <NewShop shop={shop} act={act} />}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
          </div>

          <div className={s.score}>
            <div className={s.next}>
              {run && shop.version === 'today' && <button type="button" onClick={() => start('repaired')}>Now try our proposal</button>}
              {run && <button type="button" data-quiet onClick={() => start(shop.version)}>Start again</button>}
              {!run && shop.version === 'today' && <button type="button" data-quiet onClick={leave}>I give up</button>}
              {!run && shop.version === 'repaired' && <button type="button" data-quiet onClick={() => start('today')}>Back to the shop today</button>}
            </div>
            <dl>
              {versions.map((item) => {
                const mine = runs[item.id]
                const live = item.id === shop.version && running
                const taps = mine?.taps ?? (live ? shop.taps : fewestTaps[item.id])
                return (
                  <div key={item.id} data-version={item.id}>
                    <dt>{item.label}</dt>
                    <dd><b>{taps}</b> {taps === 1 ? 'tap' : 'taps'}{mine?.left ? `, ${count(mine.seconds, 'second')}, and no headphones` : mine ? `, ${count(mine.seconds, 'second')}` : live ? `, ${count(seconds, 'second')}` : ' if you know the way'}</dd>
                    <dd aria-hidden="true"><i style={{ transform: `scaleX(${Math.min(1, taps / 20)})` }} /></dd>
                  </div>
                )
              })}
            </dl>
          </div>
        </section>

        <section id="findings" className={s.findings}>
          <div className={s.findingsText}>
            <h2>Five reasons people leave the cart behind</h2>
            <div className={s.report}>
              <div className={s.pdf} aria-hidden="true"><i /><div><b>ShopPlaza</b><em>PDF</em></div></div>
              <p>The report is a PDF you can hand to your developer, and this is what is in it. Pick a reason and drag the line across the phone.</p>
            </div>
            <div className={s.tabs} role="group" aria-label="Reason">
              {findings.map((item, index) => <button key={item.id} type="button" aria-pressed={active === index} onClick={() => setActive(index)}>{item.short}{shop.felt.includes(item.id) && <svg viewBox="0 0 12 12" role="img" aria-label="you ran into this"><path d="m2 6.5 2.7 2.7L10 3.5" /></svg>}</button>)}
            </div>
            <div className={s.stack} aria-live="polite">
              {findings.map((item, index) => (
                <div key={item.id} data-active={active === index}>
                  <h3>{item.title}</h3><p>{item.text}</p><p><b>What we propose</b>{item.fix}</p>
                </div>
              ))}
            </div>
          </div>
          <div className={s.compare}>
            <div className={s.device}>
              <div className={s.wipe} data-active={finding.id}>
                <motion.div data-comparison="original" inert style={{ clipPath: today }}><OldShop shop={{ ...open('today'), ...finding.old }} /></motion.div>
                <motion.div data-comparison="proposed" inert style={{ clipPath: proposal }}><NewShop shop={{ ...open('repaired'), ...finding.new }} /></motion.div>
                <motion.span className={s.line} style={{ x: line }} aria-hidden="true" />
                <input type="range" min="0" max="100" value={pos} aria-label="Share of the proposal shown" onChange={(event) => drag(Number(event.target.value))} />
              </div>
            </div>
            <div className={s.switch} role="group" aria-label="Version">
              <button type="button" aria-pressed={pos === 100} onClick={() => wipe(100)}>Proposal</button>
              <button type="button" aria-pressed={pos === 0} onClick={() => wipe(0)}>Today</button>
            </div>
          </div>
        </section>

        <section id="plan" className={s.plan}>
          <div className={s.planText}>
            <h2>One week of work</h2>
            <p>What repairs the most in the least time comes first. Tick off what is done.</p>
            <p role="status">{left === 0 ? 'All five repaired. Time to test again.' : <><b>{left}</b> of {week} hours to go</>}</p>
          </div>
          <div className={s.strip} aria-hidden="true">
            {findings.map((item) => <i key={item.id} data-done={done.includes(item.id)} style={{ flexGrow: item.hours }}>{item.hours}h</i>)}
          </div>
          <ul>
            {findings.map((item) => (
              <li key={item.id}>
                <label>
                  <input type="checkbox" checked={done.includes(item.id)} onChange={() => setDone(done.includes(item.id) ? done.filter((id) => id !== item.id) : [...done, item.id])} />
                  <span>{item.fix}</span><span>{item.level} priority</span><span>{item.hours} hours</span>
                </label>
              </li>
            ))}
          </ul>
          <p className={s.small}>Also in the report: the price is the palest thing on the page, and the name is a stock code that gets cut off.</p>
        </section>

        <section id="call" className={s.call}>
          <div>
            <h2>Then we go through it together</h2>
            <p>Half an hour on the phone with the report in front of us: what you can change yourself, what a developer should do and what can wait.</p>
          </div>
          <div>
            <div className={s.slots} role="group" aria-label="Choose a moment for the call">
              {slots.map((item) => <button key={item} type="button" aria-pressed={slot === item} onClick={() => setSlot(slot === item ? '' : item)}>{item}</button>)}
            </div>
            <p role="status">{slot ? `We call you on ${slot}. The report is in your mailbox before that.` : 'Pick the moment that suits you.'}</p>
          </div>
        </section>
      </main>

      <footer className={s.footer}><p><b>Report for ShopPlaza</b></p><p>Tested on a 6.1 inch phone over mobile data</p><p>Product page, cart and checkout</p></footer>
      <DemoOutro />
    </div>
  )
}
