'use client'

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { animate, AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { addUp, countable, exampleLists, maxCount, nexaQuestion, pick, priceGroups, receiptMessage, samePicks, totals, type Picks, type PriceGroup } from '@/content/price-builder'
import { findService, formatAmount, formatPrice } from '@/content/services'
import { whatsappHref } from '@/content/site'
import { loadLogo, receiptPicture, sharePicture } from './receipt-picture'
import './price-builder.css'

const counts = Array.from({ length: maxCount }, (_, index) => index + 1)

/** A part of the receipt: the paper feeds out to make room for it, and back in when it goes. */
function Printed({ as = 'div', children }: { as?: 'div' | 'li'; children: ReactNode }) {
  const reduced = useReducedMotion()
  const Tag = motion[as]
  return (
    <Tag
      className="overflow-hidden"
      initial={{ height: 0 }}
      animate={{ height: 'auto' }}
      exit={{ height: 0 }}
      transition={{ duration: reduced ? 0 : 0.55, ease: [0.3, 0.6, 0.1, 1] }}
    >
      {children}
    </Tag>
  )
}

/** A total that counts to its new amount. */
function Counting({ text }: { text: string }) {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef(0)
  useLayoutEffect(() => {
    const amount = Number(/\$([\d,.]*\d)/.exec(text)?.[1].replaceAll(',', ''))
    if (!amount || reduced) return
    const show = (value: number) => {
      shown.current = value
      if (ref.current) ref.current.textContent = value === amount ? text : text.replace(/\$[\d,.]*\d/, `$$${formatAmount(Math.round(value))}`)
    }
    // Before the paint, so the new total is not seen ahead of the count.
    show(shown.current || amount)
    const run = animate(shown.current, amount, { duration: 0.5, ease: [0.3, 0.6, 0.1, 1], onUpdate: show })
    return () => run.stop()
  }, [text, reduced])
  return <span ref={ref}>{text}</span>
}

function Option({ id, single, count, onPick }: { id: string; single: boolean; count: number; onPick: (id: string, count: number) => void }) {
  const { name, summary, price } = findService(id)!
  return (
    <div className="nx-receipt-option">
      <label className="nx-receipt-choice">
        <input
          type={single ? 'radio' : 'checkbox'}
          name={single ? 'nx-receipt-website' : undefined}
          checked={count > 0}
          onChange={(event) => onPick(id, event.target.checked ? 1 : 0)}
        />
        <span className="font-semibold">{name}</span>
        <span className="nx-receipt-price">
          {'was' in price && price.was && <><span className="sr-only">was </span><s>${formatAmount(price.was)}</s><span className="sr-only">, now</span> </>}
          {formatPrice(price)}
        </span>
        <span className="nx-receipt-about t-small">{summary}</span>
      </label>
      <AnimatePresence initial={false}>
        {id === countable && count > 0 && (
          <Printed>
            <label className="nx-receipt-count">
              How many?
              <select className="field" value={count} onChange={(event) => onPick(id, Number(event.target.value))}>
                {counts.map((number) => <option key={number}>{number}</option>)}
              </select>
            </label>
          </Printed>
        )}
      </AnimatePresence>
    </div>
  )
}

function Group({ group, picks, onPick }: { group: PriceGroup; picks: Picks; onPick: (id: string, count: number) => void }) {
  const { title, ids, single } = group
  return (
    <fieldset className="nx-receipt-group">
      <legend className="t-h3">{title}</legend>
      {single && <p className="t-small mb-2">{single.hint}</p>}
      {single && (
        <div className="nx-receipt-option">
          <label className="nx-receipt-choice">
            <input type="radio" name="nx-receipt-website" checked={!ids.some((id) => picks[id])} onChange={() => onPick(ids[0], 0)} />
            <span className="font-semibold">{single.none}</span>
          </label>
        </div>
      )}
      {ids.map((id) => <Option key={id} id={id} single={Boolean(single)} count={picks[id] ?? 0} onPick={onPick} />)}
    </fieldset>
  )
}

declare global {
  interface Window {
    /** Loaded late by the layout, and not at all behind some ad blockers. */
    nexa?: { ask: (text: string) => void }
  }
}

/** Pick from the price list, watch the receipt print, send it to us on WhatsApp. */
export function PriceBuilder() {
  const [picks, setPicks] = useState<Picks>({})
  const title = useRef<HTMLHeadingElement>(null)
  const paper = useRef<HTMLDivElement>(null)

  const receipt = addUp(picks)
  const { lines, oneTime, monthly, firstYear, quoted } = receipt
  const total = totals(receipt)
  const onPick = (id: string, count: number) => setPicks((current) => pick(current, id, count))
  const started = lines.length > 0
  // Ahead of the tap: a phone only opens its share sheet right after one.
  useEffect(() => { if (started) loadLogo() }, [started])

  return (
    <section id="add-it-up" className="section nx-anchor" aria-labelledby="add-it-up-title">
      <div className="wrap">
        <h2 id="add-it-up-title" className="t-h1">Add it up</h2>
        <p className="t-lead mt-6 max-w-[34ch] text-fg">Pick what you need and see what it costs.</p>

        <div className="nx-receipt-layout">
          <div>
            <div className="grid gap-10">
              <div role="group" aria-labelledby="nx-receipt-start">
                <p id="nx-receipt-start" className="mb-3 font-semibold">Start with an example, then change it</p>
                <div className="nx-receipt-start">
                  {exampleLists.map((list) => (
                    <button key={list.title} type="button" aria-pressed={samePicks(picks, list.picks)} onClick={() => setPicks(list.picks)}>{list.title}</button>
                  ))}
                </div>
              </div>
              {priceGroups.map((group) => <Group key={group.title} group={group} picks={picks} onPick={onPick} />)}
            </div>

            {/* Phones and tablets: the receipt is further down, so the total travels along. */}
            {lines.length > 0 && (
              <div className="nx-receipt-bar">
                <p>{total.map((part) => <Counting key={part.replace(/[\d,.]+/, '')} text={part} />)}</p>
                <a href="#nx-receipt">Receipt</a>
              </div>
            )}
          </div>

          <div>
            <div id="nx-receipt" className="nx-receipt">
              <h3 ref={title} tabIndex={-1} className="sr-only">Your receipt</h3>
              <p className="sr-only" role="status">
                {lines.length > 0 ? `Total: ${total.join(' and ')}.${quoted.length ? ` Quoted separately: ${quoted.join(', ')}.` : ''}` : total[0]}
              </p>

              <div className="nx-receipt-slot" aria-hidden="true" />
              <div className="nx-receipt-shadow">
                <div ref={paper} className="nx-receipt-paper">
                  <Image src="/brand/nextx-logo-black.png" alt="NextX" width={1745} height={749} sizes="8rem" className="nx-receipt-logo" />

                  <AnimatePresence initial={false}>
                    {lines.length === 0 && <Printed key="empty"><p>Your list prints here.</p></Printed>}
                  </AnimatePresence>
                  <ul>
                    <AnimatePresence initial={false}>
                      {lines.map((line) => (
                        <Printed as="li" key={line.id}>
                          <div className="nx-receipt-line">
                            <span>{line.name}{line.detail && <small>{line.detail}</small>}</span>
                            <span>{formatPrice(line.price)}</span>
                          </div>
                        </Printed>
                      ))}
                    </AnimatePresence>
                  </ul>

                  <AnimatePresence initial={false}>
                    {(oneTime || monthly) && (
                      <Printed key="totals">
                        <dl className="nx-receipt-totals">
                          {oneTime && <div><dt>One-time</dt><dd>{formatPrice(oneTime)}</dd></div>}
                          {monthly && <div><dt>Monthly</dt><dd>{formatPrice({ ...monthly, unit: undefined })}</dd></div>}
                          {firstYear && <div className="nx-receipt-year"><dt>First 12 months</dt><dd>{formatPrice(firstYear)}</dd></div>}
                        </dl>
                      </Printed>
                    )}
                    {quoted.length > 0 && <Printed key="quoted"><p className="pt-5">Quoted separately: {quoted.join(', ')}.</p></Printed>}
                  </AnimatePresence>
                  <p className="mt-5">This is an estimate. The final price is fixed before we start.</p>
                </div>
              </div>

              <div className="nx-receipt-actions">
                {lines.length > 0 && <a href={whatsappHref(receiptMessage(receipt))} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Send on WhatsApp</a>}
                <button
                  type="button"
                  className="link-arrow link-line cursor-pointer"
                  onClick={() => {
                    const question = nexaQuestion(receipt)
                    if (window.nexa) window.nexa.ask(question)
                    else window.open(whatsappHref(question), '_blank', 'noopener')
                  }}
                >
                  {lines.length > 0 ? 'Ask Nexa if this is right' : 'Not sure? Ask Nexa'}
                </button>
                {lines.length > 0 && <>
                  <button
                    type="button"
                    className="link-arrow link-line cursor-pointer"
                    onClick={async () => sharePicture(await receiptPicture(receipt, paper.current!))}
                  >
                    Receipt as a picture
                  </button>
                  <button
                    type="button"
                    className="link-arrow link-line cursor-pointer"
                    onClick={() => {
                      setPicks({})
                      // This button goes away with the list, so the focus needs a place to stay.
                      title.current?.focus({ preventScroll: true })
                    }}
                  >
                    Clear list
                  </button>
                </>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
