'use client'

import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import Image from 'next/image'
import { useState } from 'react'
import { DemoOutro } from '../_components/DemoOutro'
import { openDemoPage, useDemoPage } from '../_components/useDemoPage'
import { useStored } from '../_components/useStored'
import { findProduct, kinds, matches, products, showSpec, srd, topPrice, type Product } from './catalogue'
import { Compare } from './Compare'
import { PriceBoard } from './PriceBoard'
import { Roll } from './Roll'
import s from './techmart.module.css'

/** You cannot buy more than there is; what is on order has no shelf to empty. */
const most = (item: Product) => Math.min(item.stock || 5, 10)
const stockText = (stock: number) => (stock === 0 ? 'On order, about 3 weeks' : stock < 5 ? `Last ${stock} in the shop` : 'In the shop now')

const areas = [{ name: 'Paramaribo', fee: 150 }, { name: 'Wanica', fee: 225 }, { name: 'Commewijne', fee: 275 }]
const payments = { transfer: 'Bank transfer', counter: 'Card or cash at the counter' }
type Order = { number: number; names: string; total: number; pay: keyof typeof payments; area: string }
const noCart: Record<string, number> = {}
const noOrders: Order[] = []
const noCompare: string[] = []

const Price = ({ amount, was, rolls }: { amount: number; was?: number; rolls?: boolean }) => (
  <p className={s.price} data-sale={Boolean(was)}><small>SRD</small>{rolls ? <Roll amount={amount} /> : srd(amount)}{was && <s>{srd(was)}</s>}</p>
)

/** The button becomes the counter, so the shelf itself shows what is already in the cart. */
function Buy({ item, count, onChange, big }: { item: Product; count: number; onChange: (count: number) => void; big?: boolean }) {
  // Only a tap opens or closes the counter; one that was already in the cart is simply there.
  const [tapped, setTapped] = useState(false)
  const change = (next: number) => { setTapped(true); onChange(next) }
  if (!count) return <button type="button" className={big ? s.primary : s.add} data-back={tapped} onClick={() => change(1)} aria-label={`Add ${item.name} to cart`}>{item.stock ? 'Add to cart' : 'Order for me'}</button>
  return (
    <div className={s.stepper} data-new={tapped} role="group" aria-label={`${item.name} in your cart`}>
      <button type="button" aria-label="One less" onClick={() => change(count - 1)}>−</button>
      <span aria-live="polite"><Roll amount={count} /></span>
      <button type="button" aria-label="One more" disabled={count >= most(item)} onClick={() => change(count + 1)}>+</button>
    </div>
  )
}

export default function TechMartPage() {
  const page = useDemoPage('shop')
  const [search, setSearch] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [inStock, setInStock] = useState(false)
  const [max, setMax] = useState(topPrice)
  const [sort, setSort] = useState('popular')
  const [compare, setCompare] = useStored('techmart-compare', noCompare)
  const [full, setFull] = useState(false)
  const [cart, setCart] = useStored('techmart-cart', noCart)
  const [orders, setOrders] = useStored('techmart-orders', noOrders)
  const [form, setForm] = useState({ name: '', phone: '', area: '', address: '', pay: 'transfer' as keyof typeof payments })
  // A search or a department puts the products first; the price board is for people who are still looking around.
  const [browsing, setBrowsing] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const list = products
    .filter((item) => (!picked.length || picked.includes(item.kind)) && (!inStock || item.stock > 0) && item.price <= max && matches(item, search))
    .sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : 0))
  const shelf = list.map((item) => item.id).join()
  const product = products.find((item) => page === `product/${item.id}`)
  const lines = products.filter((item) => cart[item.id])
  const count = lines.reduce((sum, item) => sum + cart[item.id], 0)
  const total = lines.reduce((sum, item) => sum + item.price * cart[item.id], 0)
  const fee = areas.find((area) => area.name === form.area)?.fee ?? 0
  const compared = compare.map(findProduct)
  const filtered = picked.length > 0 || inStock || max < topPrice

  const put = (id: string, amount: number) => setCart({ ...cart, [id]: Math.min(amount, most(findProduct(id))) })
  const add = (id: string) => { put(id, (cart[id] ?? 0) + 1); openDemoPage('cart') }
  const toggleCompare = (id: string) => {
    setFull(!compare.includes(id) && compare.length === 3)
    if (compare.includes(id)) setCompare(compare.filter((item) => item !== id))
    else if (compare.length < 3) setCompare([...compare, id])
  }
  const reset = () => { setPicked([]); setInStock(false); setMax(topPrice); setSearch('') }
  const home = () => { reset(); setBrowsing(false) }
  const find = (value: string) => {
    reset()
    setSearch(value)
    setBrowsing(true)
    if (page !== 'shop') openDemoPage('shop')
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const order = (event: React.FormEvent) => {
    event.preventDefault()
    setOrders([{ number: 20431 + orders.length, names: lines.map((item) => (cart[item.id] > 1 ? `${cart[item.id]} × ${item.name}` : item.name)).join(', '), total: total + fee, pay: form.area ? 'transfer' : form.pay, area: form.area }, ...orders])
    setCart(noCart)
    openDemoPage('ordered')
  }
  const Count = browsing ? 'h1' : 'h2'
  const active = (picked.length ? 1 : 0) + (inStock ? 1 : 0) + (max < topPrice ? 1 : 0)
  const field = (name: 'name' | 'phone' | 'address') => ({ value: form[name], onChange: (event: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: event.target.value }) })

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.45, ease: [0.3, 0.7, 0.1, 1] }}>
    <div className={s.site}>
      <div>
        <header className={s.header}>
          <a href="#/shop" className={s.logo} onClick={home}>TechMart<span>SUR</span></a>
          <form role="search" onSubmit={(event) => { event.preventDefault(); find(search); if (document.activeElement instanceof HTMLElement) document.activeElement.blur() }}>
            <input aria-label="Search products" type="search" enterKeyHint="search" value={search} onChange={(event) => find(event.target.value)} placeholder="Search, for example USB-C" />
          </form>
          <a href="#/account" className={s.orders}>My orders</a>
          <a href="#/cart" className={s.cartLink} aria-label={`Cart, ${count} ${count === 1 ? 'product' : 'products'}`}>Cart <b key={count}>{count}</b></a>
        </header>
        <nav className={s.kinds} aria-label="Departments">
          {kinds.map((kind) => <a key={kind} href="#/shop" aria-current={page === 'shop' && picked.length === 1 && picked[0] === kind ? 'true' : undefined} onClick={() => { reset(); setPicked([kind]); setBrowsing(true) }}>{kind}</a>)}
        </nav>

        <main>
          {product ? (
            <article className={s.product} key={product.id}>
              <div className={s.productPhoto}><Image src={product.image} alt={product.name} fill priority sizes="(min-width: 800px) 50vw, 100vw" /></div>
              <div>
                <a href="#/shop" data-return className={s.link}>Back to all products</a>
                <h1>{product.name}</h1>
                <Price amount={product.price} was={product.was} />
                <p className={s.stock} data-out={product.stock === 0}>{stockText(product.stock)}</p>
                <div className={s.buyRow}>
                  <Buy item={product} count={cart[product.id] ?? 0} onChange={(amount) => put(product.id, amount)} big />
                  {cart[product.id] > 0 && <a href="#/cart" className={s.primary}>Go to cart</a>}
                </div>
                {cart[product.id] === product.stock && <p>That is all we have in the shop.</p>}
                <table className={s.specs}><tbody>{product.specs.map((spec) => <tr key={spec[0]}><th scope="row">{spec[0]}</th><td>{showSpec(spec)}</td></tr>)}</tbody></table>
                {products.some((item) => item !== product && item.kind === product.kind) && (
                  <div className={s.versus}>
                    <h2>Not sure? Put it next to</h2>
                    {products.filter((item) => item !== product && item.kind === product.kind).slice(0, 2).map((item) => (
                      <a key={item.id} href="#/compare" onClick={() => { setCompare([product.id, item.id]); setFull(false) }}><Image src={item.image} alt="" width="96" height="96" /><span><b>{item.name}</b>SRD {srd(item.price)}</span></a>
                    ))}
                  </div>
                )}
                <p>Two years of warranty, handled in our own shop. You do not have to ship anything abroad.</p>
              </div>
            </article>
          ) : page === 'compare' ? (
            <Compare items={compared} onToggle={toggleCompare} onAdd={add} onClear={() => setCompare(noCompare)} />
          ) : page === 'cart' ? (
            <section className={s.desk} key="cart">
              <h1>{count ? 'Your cart' : 'Your cart is empty'}</h1>
              {count === 0 ? <div><p>{orders.length ? 'Your last order is safe, you can follow it under My orders.' : 'The price drops of this week are a good place to start.'}</p><a href="#/shop" className={s.primary} onClick={home}>To the products</a></div> : (
                <>
                  <ul className={s.lines}><AnimatePresence mode="popLayout" initial={false}>{lines.map((item) => (
                    <motion.li key={item.id} layout="position" layoutDependency={lines.length} exit={{ opacity: 0 }}>
                      <a href={`#/product/${item.id}`} className={s.thumb} aria-label={`See ${item.name}`}><Image src={item.image} alt="" fill sizes="6rem" /></a>
                      <div><h2>{item.name}</h2><p className={s.stock} data-out={item.stock === 0}>{item.stock > 0 && cart[item.id] === item.stock ? 'That is all we have in the shop' : stockText(item.stock)}</p></div>
                      <Price amount={item.price * cart[item.id]} rolls />
                      <div className={s.lineEdit}>
                        <Buy item={item} count={cart[item.id]} onChange={(amount) => put(item.id, amount)} />
                        <button type="button" className={s.link} aria-label={`Remove ${item.name}`} onClick={() => put(item.id, 0)}>Remove</button>
                      </div>
                    </motion.li>
                  ))}</AnimatePresence></ul>
                  <div className={s.sum}>
                    <p className={s.total}>Total <b>SRD <Roll amount={total} /></b></p>
                    <p>Collecting on the Hermitageweg is free. Delivery starts at SRD {areas[0].fee}.</p>
                    <a href="#/checkout" className={s.primary}>Check out</a>
                    <a href="#/shop" data-return className={s.link}>Keep shopping</a>
                  </div>
                </>
              )}
            </section>
          ) : page === 'checkout' && count > 0 ? (
            <form className={s.desk} onSubmit={order}>
              <h1>Almost yours</h1>
              <div className={s.fields}>
                <label>Your name<input required autoComplete="name" {...field('name')} /></label>
                <label>Phone number<input required type="tel" autoComplete="tel" placeholder="000 0000" {...field('phone')} /></label>
                <label>Collect or deliver
                  <select value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })}>
                    <option value="">I collect it on the Hermitageweg, free</option>
                    {areas.map((area) => <option key={area.name} value={area.name}>Deliver in {area.name}, SRD {area.fee}</option>)}
                  </select>
                </label>
                {form.area ? <label>Street and number<input required autoComplete="street-address" {...field('address')} /></label> : (
                  <fieldset><legend>How do you want to pay?</legend>
                    {(Object.keys(payments) as (keyof typeof payments)[]).map((key) => <label key={key}><input type="radio" name="pay" checked={form.pay === key} onChange={() => setForm({ ...form, pay: key })} />{payments[key]}</label>)}
                  </fieldset>
                )}
              </div>
              <div className={s.sum}>
                {lines.map((item) => <p key={item.id} className={s.item}>{cart[item.id]} × {item.name}<span>{srd(item.price * cart[item.id])}</span></p>)}
                {fee > 0 && <p className={s.item}>Delivery in {form.area}<span>{srd(fee)}</span></p>}
                <p className={s.total}>To pay <b>SRD <Roll amount={total + fee} /></b></p>
                <button type="submit" className={s.primary}>Place my order</button>
                <a href="#/cart" className={s.link}>Change my cart</a>
              </div>
            </form>
          ) : page === 'checkout' ? (
            <section className={s.desk} key="nothing"><h1>Nothing to pay</h1><div><p>Your cart is empty.</p><a href="#/shop" className={s.primary}>To the products</a></div></section>
          ) : page === 'ordered' && orders.length > 0 ? (
            <section className={s.desk} key="ordered">
              <h1>Order TM-{orders[0].number} is in</h1>
              <div>
                <p>{orders[0].names}</p>
                <p>{orders[0].pay === 'transfer' ? `Transfer the amount and mention TM-${orders[0].number}. We ${orders[0].area ? `bring it to you in ${orders[0].area}` : 'have it ready at the counter'} as soon as it is in.` : `We keep it at the counter for three days. Mention TM-${orders[0].number} and pay there.`}</p>
                <a href="#/account" className={s.primary}>Follow my order</a>
              </div>
              <div className={s.sum}>
                <p className={s.total}>To pay <b>SRD {srd(orders[0].total)}</b></p>
                {orders[0].pay === 'transfer' && <><p className={s.item}>Bank<span>Sample Bank N.V.</span></p><p className={s.item}>Account<span>00.00.00.000</span></p></>}
                <p>This is a demo order, so there is nothing to pay.</p>
              </div>
            </section>
          ) : page === 'account' ? (
            <section className={s.account}>
              <h1>My orders</h1>
              <p>Signed in as a sample customer.</p>
              {orders.map((item) => (
                <article key={item.number}>
                  <div><h2>Order TM-{item.number}</h2><p>{item.names}</p><Price amount={item.total} /></div>
                  <ol className={s.track}>
                    <li data-done>Order received<span>Just now</span></li>
                    {item.pay === 'transfer' && <li data-done aria-current="step">Waiting for your transfer<span>Mention TM-{item.number}</span></li>}
                    <li data-done={item.pay === 'counter' || undefined} aria-current={item.pay === 'counter' ? 'step' : undefined}>{item.area ? `On its way to ${item.area}` : 'Ready at the counter'}<span>{item.pay === 'counter' ? 'Pay when you collect' : 'You get a message'}</span></li>
                    <li>{item.area ? 'Delivered' : 'Collected'}<span>{item.area ? 'At your door' : 'Bring your ID'}</span></li>
                  </ol>
                </article>
              ))}
              <article>
                <div><h2>Order TM-20418</h2><p>Vector 34 monitor, Core keyboard</p><Price amount={20850} /></div>
                <ol className={s.track}>
                  <li data-done>Order received<span>Monday 10:12</span></li>
                  <li data-done>Payment confirmed<span>Monday 14:30</span></li>
                  <li data-done aria-current="step">Ready at the counter<span>Tuesday 09:05</span></li>
                  <li>Collected<span>Bring your ID</span></li>
                </ol>
              </article>
              <article>
                <div><h2>Order TM-19877</h2><p>Norda headphones</p><Price amount={5600} /></div>
                <p className={s.stock}>Collected. Warranty runs for another 21 months.</p>
              </article>
            </section>
          ) : (
            <>
              {!browsing && <PriceBoard onAdd={add} />}

              <div className={s.catalogue}>
                <button type="button" className={s.filterToggle} aria-expanded={filtersOpen} aria-controls="filters" onClick={() => setFiltersOpen(!filtersOpen)}>{filtersOpen ? 'Hide filters' : active ? `Filters (${active})` : 'Filters'}</button>
                <form id="filters" className={s.filters} data-open={filtersOpen} aria-label="Filters" onSubmit={(event) => event.preventDefault()}>
                  <div>
                  <fieldset><legend>Department</legend>
                    {kinds.map((kind) => <label key={kind}><input type="checkbox" checked={picked.includes(kind)} onChange={() => setPicked(picked.includes(kind) ? picked.filter((one) => one !== kind) : [...picked, kind])} />{kind}<span>{products.filter((item) => item.kind === kind).length}</span></label>)}
                  </fieldset>
                  <fieldset><legend>Price up to SRD {srd(max)}</legend>
                    <input type="range" aria-label="Highest price" aria-valuetext={`SRD ${srd(max)}`} min={1000} max={topPrice} step={500} value={max} onChange={(event) => setMax(Number(event.target.value))} />
                  </fieldset>
                  <fieldset><legend>Stock</legend>
                    <label><input type="checkbox" checked={inStock} onChange={() => setInStock(!inStock)} />In the shop now</label>
                  </fieldset>
                  {filtered && <button type="button" className={s.link} onClick={reset}>Clear filters</button>}
                  </div>
                </form>

                <section aria-labelledby="count">
                  <div className={s.bar}>
                    <Count id="count" aria-live="polite">{list.length} {list.length === 1 ? 'product' : 'products'}{picked.length === 1 && ` in ${picked[0]}`}{search.trim() && ` for “${search.trim()}”`}</Count>
                    <label>Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="popular">Most sold</option><option value="low">Lowest price</option><option value="high">Highest price</option></select></label>
                  </div>
                  {list.length === 0 ? (
                    <div className={s.empty}>
                      <h3>{search.trim() ? `We do not sell “${search.trim()}”${filtered ? ' with these filters' : ''}` : 'Nothing matches these filters'}</h3>
                      <p>{search.trim() ? 'Try one word, like laptop, speaker or USB-C.' : 'Raise the price or clear the filters to see everything again.'}</p>
                      <button type="button" className={s.primary} onClick={reset}>Show all products</button>
                    </div>
                  ) : (
                    // Without the price board the shelf starts somewhere else: a new shelf, or every product would fly there.
                    <ul className={s.grid} key={String(browsing)}>
                      <AnimatePresence mode="popLayout" initial={false}>
                      {list.map((item) => (
                        <motion.li key={item.id} data-deal={Boolean(item.was)} layout="position" layoutDependency={shelf} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
                          <a href={`#/product/${item.id}`} className={s.photo} tabIndex={-1} aria-hidden="true"><Image src={item.image} alt="" fill sizes="(min-width: 1100px) 25vw, 50vw" /></a>
                          <div>
                            <h3><a href={`#/product/${item.id}`}>{item.name}</a></h3>
                            <p>{item.specs.slice(0, 2).map(showSpec).join(', ')}</p>
                            <Price amount={item.price} was={item.was} />
                            <p className={s.stock} data-out={item.stock === 0}>{stockText(item.stock)}</p>
                            <div className={s.buy}>
                              <Buy item={item} count={cart[item.id] ?? 0} onChange={(amount) => put(item.id, amount)} />
                              <label><input type="checkbox" checked={compare.includes(item.id)} onChange={() => toggleCompare(item.id)} aria-label={`Compare ${item.name}`} />Compare</label>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                      </AnimatePresence>
                    </ul>
                  )}
                </section>
              </div>

              <AnimatePresence>
              {compare.length > 0 && (
                <motion.div className={s.tray} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}>
                  <div>{compared.map((item) => <Image key={item.id} src={item.image} alt="" width="96" height="96" />)}</div>
                  <p role="status">{full ? 'Three is the most. Take one out first.' : compared.length === 1 ? 'Tick another product to compare' : compared.map((item) => item.name).join(', ')}</p>
                  <a href="#/compare">{compared.length === 1 ? 'Open' : `Compare ${compared.length}`}</a>
                </motion.div>
              )}
              </AnimatePresence>
            </>
          )}
        </main>

        <footer className={s.footer}>
          <div><h2>Come and try it</h2><p>Hermitageweg 00, Paramaribo<br />Mon to Sat, 09:00 to 19:00<br />Sunday, 10:00 to 15:00</p></div>
          <div><h2>Paying</h2><p>Bank transfer in SRD or USD<br />Card or cash at the counter</p></div>
          <div><h2>Something broken?</h2><p>Bring it with your order number. The repair desk is open until 17:00.</p></div>
          <nav aria-label="Footer"><a href="#/shop" onClick={home}>All products</a><a href="#/compare">Compare</a><a href="#/account">My orders</a></nav>
        </footer>
      </div>
      <DemoOutro />
    </div>
    </MotionConfig>
  )
}
