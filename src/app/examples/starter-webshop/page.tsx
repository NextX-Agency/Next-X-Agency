'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { DemoOutro } from '../_components/DemoOutro'
import { openDemoPage, useDemoPage } from '../_components/useDemoPage'
import { Dyed, Paint, useDip } from './Dyed'
import { bagTotal, changeBag, delivery, findProduct, products, srd, type Colour, type Line, type Product } from './products'
import { useStored } from '../_components/useStored'
import { advise } from './size'
import { SizeAdvice, type Body } from './SizeAdvice'
import s from './bloom.module.css'

const kinds = ['Everything', 'Dresses', 'Tops and trousers', 'Extras']
const measures = [['S', '84 to 88', '66 to 70', '92 to 96'], ['M', '89 to 94', '71 to 76', '97 to 102'], ['L', '95 to 101', '77 to 83', '103 to 109'], ['XL', '102 to 109', '84 to 91', '110 to 117']]
const emptyBag: Line[] = []
/** The pieces that stay walk to their new place on the wall. */
const WALK = '::view-transition-group(*) { animation-duration: .5s; animation-timing-function: cubic-bezier(.2, .7, .1, 1); }'
type Order = { lines: Line[]; deliver: boolean; name: string }
const noOrder: Order | null = null

function Swatches({ product, value, onPick, named }: { product: Product; value: Colour; onPick: (colour: Colour) => void; named?: boolean }) {
  return (
    <div role="group" aria-label={`Colour of the ${product.name.toLowerCase()}`} className={s.swatches} data-named={named}>
      {product.colours.map((colour) => (
        <button key={colour.name} type="button" aria-label={colour.name} aria-pressed={value === colour} onClick={() => onPick(colour)}>
          <i style={{ background: colour.hex }} />{named && <span>{colour.name}</span>}
        </button>
      ))}
    </div>
  )
}

function Thumb({ line }: { line: Line }) {
  const item = findProduct(line.id)
  return <span className={s.thumb}><Dyed product={item} colour={item.colours.find((colour) => colour.name === line.colour)!} sizes="6rem" /></span>
}

/** She stands in front of the headline; a new colour rises through the dress and the letters together. */
function Hero({ colour, onPick }: { colour: Colour; onPick: (colour: Colour) => void }) {
  const dress = products[0]
  const { dry, wet } = useDip(colour)
  const [ready, setReady] = useState(false)
  const stand = useCallback(() => setReady(true), [])
  const words = <><span>Dressed for</span> <span><span>thirty</span> <span>degrees</span></span></>
  return (
    <section className={s.hero}>
      <div className={s.scene} style={{ color: dry.ink }}>
        <h1>{words}</h1>
        <div className={s.model} data-ready={ready}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the same file the canvas reads, so it is fetched once */}
          <img src={dress.image} alt="Woman in a wide linen dress with her hands in the pockets" width="428" height="428" fetchPriority="high" />
          <Paint key={dry.hex} product={dress} colour={dry} cut onReady={stand} />
        </div>
      </div>
      {wet.map((dye, i) => (
        <div key={`${i} ${dye.hex}`} className={s.dip} style={{ color: dye.ink }} aria-hidden="true">
          <div><div className={s.scene}><p>{words}</p><div className={s.model} data-ready="true"><Paint product={dress} colour={dye} cut /></div></div></div>
        </div>
      ))}
      <Swatches product={dress} value={colour} onPick={onPick} named />
      <div className={s.heroBuy}>
        <p>{dress.name} <b>{srd(dress.price)}</b></p>
        <a href={`#/${dress.id}`} className={s.primary}>Choose your size</a>
      </div>
    </section>
  )
}

export default function BloomPage() {
  const page = useDemoPage('home')
  const [kind, setKind] = useState('Everything')
  const [picked, setPicked] = useState<Record<string, Colour>>({})
  const [size, setSize] = useState<Record<string, string>>({})
  const [body, setBody] = useState<Body>({ usual: '', step: 0, height: 168 })
  const [bag, setBag] = useStored('bloom-bag', emptyBag)
  const [order, setOrder] = useStored<Order | null>('bloom-order', noOrder)
  const [added, setAdded] = useState<Line | null>(null)
  const [asked, setAsked] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', address: '', deliver: false })
  const sizesRef = useRef<HTMLDivElement>(null)
  const jump = useRef('')
  const move = { duration: useReducedMotion() ? 0 : 0.4, ease: [0.2, 0.7, 0.1, 1] as const }

  const product = products.find((item) => item.id === page)
  const colourOf = (item: Product) => picked[item.id] ?? item.colours[0]
  const pick = (item: Product) => (colour: Colour) => setPicked({ ...picked, [item.id]: colour })
  // A size somebody taps goes before the one we advise.
  const sizeOf = (item: Product) => (item.sizes.length === 1 ? item.sizes[0] : size[item.id] ?? (body.usual ? advise(item, body.usual, body.step).size : undefined))
  const measure = (next: Body) => {
    setBody(next)
    if (next.height === body.height) setSize({})
  }
  const shown = products.filter((item) => kind === 'Everything' || item.kind === kind)
  const total = bagTotal(bag)
  const count = bag.reduce((sum, line) => sum + line.count, 0)
  const field = (name: 'name' | 'phone' | 'address') => ({ value: form[name], onChange: (event: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: event.target.value }) })

  const filter = (item: string) => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return setKind(item)
    // Named only while they walk, so leaving the demo does not pick the pieces up as well.
    const name = (on: boolean) => document.querySelectorAll<HTMLElement>('[data-piece]').forEach((piece) => { piece.style.viewTransitionName = on ? `piece-${piece.dataset.piece}` : '' })
    name(true)
    document.startViewTransition(() => { flushSync(() => setKind(item)); name(true) }).finished.finally(() => name(false))
  }

  // "#shop" is a place on the home page; from another page it has to exist first.
  useEffect(() => {
    if (page === 'home' && jump.current) document.getElementById(jump.current)?.scrollIntoView({ behavior: 'instant' })
    jump.current = ''
  }, [page])
  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(null), 6000)
    return () => clearTimeout(timer)
  }, [added])

  const add = (item: Product) => {
    const chosen = sizeOf(item)
    if (!chosen) {
      setAsked(true)
      sizesRef.current?.scrollIntoView({ block: 'center' })
      sizesRef.current?.querySelector<HTMLButtonElement>('button:enabled')?.focus({ preventScroll: true })
      return
    }
    const line = { id: item.id, colour: colourOf(item).name, size: chosen, count: 1 }
    setBag(changeBag(bag, line, 1))
    setAdded(line)
  }

  return (
    <div
      className={s.site} id="top" style={{ '--red': colourOf(product ?? products[0]).ink } as React.CSSProperties}
      onClickCapture={(event) => {
        const href = event.target instanceof Element ? event.target.closest('a[href^="#"]')?.getAttribute('href') : null
        jump.current = href && !href.startsWith('#/') && page !== 'home' ? href.slice(1) : ''
      }}
    >
      <style>{WALK}</style>
      <div>
        <header className={s.header}>
          <a href="#/home" className={s.logo}>Bloom</a>
          <nav aria-label="Bloom"><a href="#shop">Shop</a><a href="#order" className={s.wide}>How ordering works</a><a href="#/bag" className={s.bagLink}>Bag <b key={count}>{count}</b></a></nav>
        </header>

        <main>
          {product ? (
            <article className={s.product} key={product.id}>
              <div className={s.photo}><Dyed product={product} colour={colourOf(product)} priority alt={`${product.name} in ${colourOf(product).name}`} sizes="(min-width: 800px) 50vw, 100vw" /></div>
              <div className={s.choose}>
                <a href="#/home" data-return className={s.back}>All clothes</a>
                <h1>{product.name}</h1>
                <p className={s.price}>{srd(product.price)}</p>
                <p>{product.note}</p>
                <h2>Colour: {colourOf(product).name}</h2>
                <Swatches product={product} value={colourOf(product)} onPick={pick(product)} />
                {product.sizes.length > 1 && (
                  <>
                    <h2 id="size" aria-live="polite">{asked && !sizeOf(product) ? 'Choose your size first' : sizeOf(product) ? `Size: ${sizeOf(product)}` : 'Size'}</h2>
                    <div ref={sizesRef} role="group" aria-labelledby="size" className={s.sizes}>
                      {product.sizes.map((item) => {
                        const gone = product.soldOut?.includes(item)
                        return <button key={item} type="button" disabled={gone} aria-label={gone ? `${item}, sold out` : item} aria-pressed={sizeOf(product) === item} onClick={() => setSize({ ...size, [product.id]: item })}>{item}</button>
                      })}
                      {product.soldOut && <span>{product.soldOut[0]} is sold out</span>}
                    </div>
                    <SizeAdvice product={product} body={body} onBody={measure}>
                      <table>
                        <thead><tr><th scope="col">In cm</th><th scope="col">Bust</th><th scope="col">Waist</th><th scope="col">Hips</th></tr></thead>
                        <tbody>{measures.filter(([name]) => product.sizes.includes(name)).map(([name, ...rest]) => <tr key={name}><th scope="row">{name}</th>{rest.map((value) => <td key={value}>{value}</td>)}</tr>)}</tbody>
                      </table>
                      <p>In between? Take the smaller one, our cut is wide.</p>
                    </SizeAdvice>
                  </>
                )}
                <button type="button" className={s.primary} onClick={() => add(product)}>Put in bag</button>
                <div className={s.more}>
                  <details><summary>Fabric and washing</summary><div><p>{product.fabric}</p></div></details>
                </div>
              </div>
              <section className={s.with} aria-labelledby="with">
                <h2 id="with">Goes well with it</h2>
                {product.goesWith.map(findProduct).map((item) => (
                  <a key={item.id} href={`#/${item.id}`}><span className={s.photo}><Dyed product={item} colour={colourOf(item)} sizes="(min-width: 800px) 30vw, 50vw" /></span><b>{item.name}</b>{srd(item.price)}</a>
                ))}
              </section>
            </article>
          ) : page === 'bag' ? (
            <section className={s.desk}>
              <h1>Your bag</h1>
              {bag.length === 0 ? <div><p>Nothing in here yet. The linen dress is a good start.</p><a href="#/linen-dress" className={s.primary}>Look at the dress</a></div> : (
                <>
                  <ul className={s.lines}>
                    <AnimatePresence initial={false}>{bag.map((line) => {
                      const item = findProduct(line.id)
                      return (
                        <motion.li key={line.id + line.colour + line.size} className={s.fold} initial={false} animate={{ gridTemplateRows: '1fr', opacity: 1 }} exit={{ gridTemplateRows: '0fr', opacity: 0 }} transition={move}><div><div className={s.line}>
                          <a href={`#/${line.id}`} aria-label={`See the ${item.name.toLowerCase()}`}><Thumb line={line} /></a>
                          <div><h2>{item.name}</h2><p>{line.colour}{item.sizes.length > 1 && `, size ${line.size}`}</p><b>{srd(item.price * line.count)}</b></div>
                          <div className={s.count}>
                            <button type="button" aria-label={`One less ${item.name}`} onClick={() => setBag(changeBag(bag, line, -1))}>−</button>
                            <span aria-live="polite">{line.count}</span>
                            <button type="button" aria-label={`One more ${item.name}`} onClick={() => setBag(changeBag(bag, line, 1))}>+</button>
                            <button type="button" className={s.back} aria-label={`Remove ${item.name}`} onClick={() => setBag(changeBag(bag, line, -line.count))}>Remove</button>
                          </div>
                        </div></div></motion.li>
                      )
                    })}</AnimatePresence>
                  </ul>
                  <div className={s.sum}>
                    <p className={s.total}>Together <b>{srd(total)}</b></p>
                    <p>Free to collect in the shop. Delivery in Paramaribo is {srd(delivery)}.</p>
                    <a href="#/checkout" className={s.primary}>Check out</a>
                    <a href="#shop" className={s.back}>Keep looking</a>
                  </div>
                </>
              )}
            </section>
          ) : page === 'checkout' && bag.length > 0 ? (
            <form className={s.desk} onSubmit={(event) => {
              event.preventDefault()
              setOrder({ lines: bag, deliver: form.deliver, name: form.name.trim().split(' ')[0] })
              setBag(emptyBag)
              openDemoPage('ordered')
            }}>
              <h1>Where does it go?</h1>
              <div className={s.fields}>
                <label>Your name<input required autoComplete="name" {...field('name')} /></label>
                <label>WhatsApp number<input required type="tel" autoComplete="tel" placeholder="000 0000" {...field('phone')} /></label>
                <fieldset>
                  <legend>How do you want it?</legend>
                  <label><input type="radio" name="how" checked={!form.deliver} onChange={() => setForm({ ...form, deliver: false })} /><span><b>I collect it</b>Domineestraat, free</span></label>
                  <label><input type="radio" name="how" checked={form.deliver} onChange={() => setForm({ ...form, deliver: true })} /><span><b>Bring it to me</b>Paramaribo, {srd(delivery)}</span></label>
                </fieldset>
                {form.deliver && <label>Street and number<input required autoComplete="street-address" {...field('address')} /></label>}
              </div>
              <div className={s.sum}>
                {bag.map((line) => <p key={line.id + line.colour + line.size} className={s.item}>{line.count} × {findProduct(line.id).name} <span>{srd(findProduct(line.id).price * line.count)}</span></p>)}
                {form.deliver && <p className={s.item}>Delivery <span>{srd(delivery)}</span></p>}
                <p className={s.total}>To pay <b>{srd(total + (form.deliver ? delivery : 0))}</b></p>
                <button type="submit" className={s.primary}>Order and pay by transfer</button>
                <a href="#/bag" className={s.back}>Change my bag</a>
              </div>
            </form>
          ) : page === 'ordered' && order ? (
            <section className={s.desk}>
              <h1>Thank you, {order.name}</h1>
              <div>
                <p>Your order is set aside. Transfer the amount and we {order.deliver ? 'bring it to you' : 'have it ready in the shop'} the day the money is in.</p>
                <ul className={s.lines}>{order.lines.map((line) => <li key={line.id + line.colour + line.size} className={s.line}><Thumb line={line} /><div><h2>{line.count} × {findProduct(line.id).name}</h2><p>{line.colour}{line.size !== 'One size' && `, size ${line.size}`}</p></div></li>)}</ul>
              </div>
              <div className={s.sum}>
                <dl>
                  <div><dt>Amount</dt><dd>{srd(bagTotal(order.lines) + (order.deliver ? delivery : 0))}</dd></div>
                  {order.deliver && <div><dt>Of which delivery</dt><dd>{srd(delivery)}</dd></div>}
                  <div><dt>Bank</dt><dd>Sample Bank N.V.</dd></div>
                  <div><dt>Account</dt><dd>00.00.00.000</dd></div>
                  <div><dt>Mention</dt><dd>BLOOM-1042</dd></div>
                </dl>
                <p>This is a demo order. Please do not transfer anything.</p>
                <a href="#shop" className={s.primary}>Back to the shop</a>
              </div>
            </section>
          ) : page === 'checkout' ? (
            <section className={s.desk}><h1>Nothing to pay yet</h1><div><p>Your bag is empty.</p><a href="#shop" className={s.primary}>To the clothes</a></div></section>
          ) : (
            <>
              <Hero colour={colourOf(products[0])} onPick={pick(products[0])} />

              <section id="shop" className={s.shop}>
                <div className={s.shopHead}>
                  <h2>Pick your piece, then dye it</h2>
                  <div role="group" aria-label="Filter by kind">
                    {kinds.map((item) => <button key={item} type="button" aria-pressed={kind === item} onClick={() => filter(item)}>{item}</button>)}
                  </div>
                </div>
                <ul className={s.wall}>
                  {shown.map((item) => (
                    <li key={item.id} data-piece={item.id}>
                      <a href={`#/${item.id}`}>
                        <span className={s.photo}><Dyed product={item} colour={colourOf(item)} sizes="(min-width: 900px) 40vw, 50vw" /></span>
                        <h3>{item.name}</h3><b>{srd(item.price)}</b>
                      </a>
                      <Swatches product={item} value={colourOf(item)} onPick={pick(item)} />
                    </li>
                  ))}
                </ul>
              </section>

              <section id="order" className={s.order}>
                <h2>Order today, wear it this weekend</h2>
                <div>
                  <p><b>Pay by bank transfer</b>You see our account number after you order. Send the receipt on WhatsApp and we pack it.</p>
                  <p><b>Collect or have it delivered</b>Pick it up in the shop for free, or pay {srd(delivery)} for delivery in Paramaribo.</p>
                  <p><b>Wrong size?</b>Swap it within seven days, with the label still on.</p>
                  <a href="#/bag" className={s.primary}>{count ? `Open your bag, ${srd(total)}` : 'Open your bag'}</a>
                </div>
              </section>
            </>
          )}
        </main>

        <footer className={s.footer}>
          <div>
            <p>Domineestraat 00, Paramaribo<br />Mon to Sat, 09:00 to 17:00</p>
            <p>WhatsApp 000-0000<br />@bloom.example</p>
            <nav aria-label="Footer"><a href="#shop">Shop</a><a href="#order">Paying and delivery</a><a href="#/bag">Your bag</a></nav>
          </div>
          <p className={s.big} aria-hidden="true">Bloom</p>
        </footer>
      </div>
      <DemoOutro />

      <div role="status" className={s.added}>
        <AnimatePresence>{added && (product || page === 'home') && (
          <motion.div key="added" initial={false} animate={{ y: '0%' }} exit={{ y: '130%' }} transition={move}>
            <Thumb key={added.id} line={added} />
            <p key={count}><b>In your bag</b>{added.colour}{added.size !== 'One size' && `, ${added.size}`}</p>
            <a href="#/bag" className={s.primary}>View bag</a>
          </motion.div>
        )}</AnimatePresence>
      </div>
    </div>
  )
}
