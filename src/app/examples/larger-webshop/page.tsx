'use client'

import Image from 'next/image'
import { useState } from 'react'
import { DemoDialog } from '../_components/DemoDialog'
import { DemoOutro } from '../_components/DemoOutro'
import { useDemoPage } from '../_components/useDemoPage'
import s from './techmart.module.css'

type Product = { id: string; name: string; kind: string; price: number; was?: number; stock: number; image: string; specs: [string, string][] }
const products: Product[] = [
  { id: 'norda-anc', name: 'Norda headphones', kind: 'Audio', price: 4890, was: 5600, stock: 12, image: '/demo-assets/tech-headphones.jpg', specs: [['Type', 'Noise cancelling'], ['Battery', '32 hours'], ['Charging', 'USB-C'], ['Folds flat', 'Yes']] },
  { id: 'vector-34', name: 'Vector 34 monitor', kind: 'Screens', price: 18900, stock: 2, image: '/demo-assets/tech-ultrawide.webp', specs: [['Size', '34 inch, curved'], ['Resolution', '3440 × 1440'], ['Input', 'USB-C, HDMI'], ['Stand', 'Height adjustable']] },
  { id: 'pocket-buds', name: 'Pocket earbuds', kind: 'Audio', price: 1650, stock: 31, image: '/demo-assets/tech-earbuds.webp', specs: [['Fit', 'In-ear'], ['Battery', '24 hours with the case'], ['Charging', 'USB-C'], ['Splashproof', 'Yes']] },
  { id: 'orion-14', name: 'Orion 14 laptop', kind: 'Laptops', price: 24990, was: 27500, stock: 4, image: '/demo-assets/tech-orion.jpg', specs: [['Screen', '14 inch, matte'], ['Memory', '16 GB'], ['Storage', '512 GB SSD'], ['Weight', '1.3 kg']] },
  { id: 'boom-mini', name: 'Boom Mini speaker', kind: 'Audio', price: 1290, stock: 18, image: '/demo-assets/tech-speaker.webp', specs: [['Size', 'Fits a cup holder'], ['Battery', '14 hours'], ['Charging', 'USB-C'], ['Waterproof', 'Yes, also in the pool']] },
  { id: 'aeropad-11', name: 'AeroPad 11 tablet', kind: 'Tablets', price: 12450, stock: 0, image: '/demo-assets/tech-aeropad.jpg', specs: [['Screen', '11 inch'], ['Storage', '128 GB'], ['Connection', 'Wi-Fi'], ['Pen', 'Included']] },
  { id: 'drift-mouse', name: 'Drift gaming mouse', kind: 'Gaming', price: 1480, stock: 9, image: '/demo-assets/tech-mouse.webp', specs: [['Connection', 'Wireless'], ['Weight', '72 grams'], ['Battery', '60 hours'], ['Buttons', '6']] },
  { id: 'orion-air', name: 'Orion Air laptop', kind: 'Laptops', price: 19750, stock: 6, image: '/demo-assets/tech-slim-laptop.webp', specs: [['Screen', '13 inch'], ['Memory', '8 GB'], ['Storage', '256 GB SSD'], ['Weight', '1.1 kg']] },
  { id: 'core-keys', name: 'Core keyboard', kind: 'Accessories', price: 1950, stock: 23, image: '/demo-assets/tech-keyboard.jpg', specs: [['Layout', 'US, full size'], ['Connection', 'Bluetooth, USB-C'], ['Battery', '3 months'], ['Works with', 'Windows, macOS']] },
  { id: 'reserve-20', name: 'Reserve power bank', kind: 'Accessories', price: 890, was: 1100, stock: 40, image: '/demo-assets/tech-powerbank.webp', specs: [['Capacity', '20,000 mAh'], ['Ports', 'USB-C and USB-A'], ['Charges a phone', 'About four times'], ['Cable', 'Included']] },
  { id: 'pulse-pad', name: 'Pulse controller', kind: 'Gaming', price: 2750, stock: 8, image: '/demo-assets/tech-gamepad.webp', specs: [['Works with', 'PC, console'], ['Connection', 'Wireless'], ['Battery', '30 hours'], ['Headphone jack', 'Yes']] },
]
const kinds = ['Laptops', 'Tablets', 'Screens', 'Audio', 'Gaming', 'Accessories']
const srd = (amount: number) => amount.toLocaleString('en-US')
const stockText = (stock: number) => (stock === 0 ? 'On order, about 3 weeks' : stock < 5 ? `Last ${stock} in the shop` : 'In the shop now')

const Price = ({ item }: { item: Product }) => (
  <p className={s.price} data-sale={Boolean(item.was)}><small>SRD</small>{srd(item.price)}{item.was && <s>{srd(item.was)}</s>}</p>
)

export default function TechMartPage() {
  const page = useDemoPage('shop')
  const [search, setSearch] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [inStock, setInStock] = useState(false)
  const [max, setMax] = useState(28000)
  const [sort, setSort] = useState('popular')
  const [compare, setCompare] = useState<string[]>([])
  const [cart, setCart] = useState<Record<string, number>>({})
  const [cartOpen, setCartOpen] = useState(false)
  const [ordered, setOrdered] = useState(false)

  const list = products
    .filter((item) => (!picked.length || picked.includes(item.kind)) && (!inStock || item.stock > 0) && item.price <= max)
    .filter((item) => `${item.name} ${item.kind} ${item.specs.flat().join(' ')}`.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : 0))
  const product = products.find((item) => page === `product/${item.id}`)
  const lines = products.filter((item) => cart[item.id])
  const count = lines.reduce((sum, item) => sum + cart[item.id], 0)
  const total = lines.reduce((sum, item) => sum + item.price * cart[item.id], 0)
  const toggle = (values: string[], value: string) => (values.includes(value) ? values.filter((item) => item !== value) : [...values, value])
  const add = (id: string) => { setCart({ ...cart, [id]: (cart[id] ?? 0) + 1 }); setOrdered(false); setCartOpen(true) }
  const reset = () => { setPicked([]); setInStock(false); setMax(28000); setSearch('') }

  return (
    <div className={s.site}>
      <header className={s.header}>
        <a href="#/shop" className={s.logo}>TechMart<span>SUR</span></a>
        <form role="search" onSubmit={(event) => { event.preventDefault(); window.location.hash = '#/shop' }}>
          <input aria-label="Search products" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search, for example USB-C" />
        </form>
        <nav aria-label="Account and cart">
          <a href="#/account">My orders</a>
          <button type="button" onClick={() => setCartOpen(true)}>Cart <b>{count}</b></button>
        </nav>
      </header>
      <nav className={s.kinds} aria-label="Departments">
        {kinds.map((kind) => <a key={kind} href="#/shop" onClick={() => setPicked([kind])}>{kind}</a>)}
      </nav>

      <main>
        {product ? (
          <article className={s.product}>
            <div className={s.productPhoto}><Image src={product.image} alt={product.name} fill priority sizes="(min-width: 800px) 50vw, 100vw" /></div>
            <div>
              <a href="#/shop" className={s.link}>Back to all products</a>
              <h1>{product.name}</h1>
              <Price item={product} />
              <p className={s.stock} data-out={product.stock === 0}>{stockText(product.stock)}</p>
              <button type="button" className={s.primary} onClick={() => add(product.id)}>{product.stock ? 'Add to cart' : 'Order it for me'}</button>
              <table className={s.specs}><tbody>{product.specs.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody></table>
              <p>Two years of warranty, handled in our own shop. You do not have to ship anything abroad.</p>
            </div>
          </article>
        ) : page === 'account' ? (
          <section className={s.account}>
            <h1>My orders</h1>
            <p>Signed in as a sample customer.</p>
            <article>
              <div><h2>Order TM-20418</h2><p>Vector 34 monitor, Core keyboard</p><Price item={{ ...products[1], price: 20850 }} /></div>
              <ol className={s.track}>
                <li data-done>Order received<span>Monday 10:12</span></li>
                <li data-done>Payment confirmed<span>Monday 14:30</span></li>
                <li data-done aria-current="step">Ready at the counter<span>Tuesday 09:05</span></li>
                <li>Collected<span>Bring your ID</span></li>
              </ol>
            </article>
            <article>
              <div><h2>Order TM-19877</h2><p>Norda headphones</p><Price item={{ ...products[0], was: undefined }} /></div>
              <p className={s.stock}>Collected. Warranty runs for another 21 months.</p>
            </article>
          </section>
        ) : (
          <>
            <section className={s.deal}>
              <div>
                <h1>Norda: silence for the whole flight</h1>
                <p>Noise cancelling, 32 hours on one charge.</p>
                <Price item={products[0]} />
                <a href="#/product/norda-anc" className={s.primary}>See the headphones</a>
              </div>
              <div className={s.dealPhoto}><Image src="/demo-assets/tech-headphones.jpg" alt="Black Norda headphones" fill priority sizes="(min-width: 800px) 50vw, 100vw" /></div>
            </section>

            <div className={s.catalogue}>
              <form className={s.filters} aria-label="Filters" onSubmit={(event) => event.preventDefault()}>
                <fieldset><legend>Department</legend>
                  {kinds.map((kind) => <label key={kind}><input type="checkbox" checked={picked.includes(kind)} onChange={() => setPicked(toggle(picked, kind))} />{kind}<span>{products.filter((item) => item.kind === kind).length}</span></label>)}
                </fieldset>
                <fieldset><legend>Price up to SRD {srd(max)}</legend>
                  <input type="range" aria-label="Highest price" min={1000} max={28000} step={500} value={max} onChange={(event) => setMax(Number(event.target.value))} />
                </fieldset>
                <fieldset><legend>Stock</legend>
                  <label><input type="checkbox" checked={inStock} onChange={() => setInStock(!inStock)} />In the shop now</label>
                </fieldset>
                <button type="button" className={s.link} onClick={reset}>Clear filters</button>
              </form>

              <section aria-labelledby="count">
                <div className={s.bar}>
                  <h2 id="count" aria-live="polite">{list.length} {list.length === 1 ? 'product' : 'products'}</h2>
                  <label>Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="popular">Most sold</option><option value="low">Lowest price</option><option value="high">Highest price</option></select></label>
                </div>
                {list.length === 0 ? <div className={s.empty}><h3>Nothing matches these filters</h3><p>Raise the price or clear the filters to see everything again.</p><button type="button" className={s.primary} onClick={reset}>Clear filters</button></div> : (
                  <ul className={s.grid}>
                    {list.map((item) => (
                      <li key={item.id}>
                        <a href={`#/product/${item.id}`}><span className={s.photo}><Image src={item.image} alt="" fill sizes="(min-width: 1100px) 25vw, 50vw" /></span><h3>{item.name}</h3></a>
                        <p>{item.specs[0][1]}, {item.specs[1][1]}</p>
                        <Price item={item} />
                        <p className={s.stock} data-out={item.stock === 0}>{stockText(item.stock)}</p>
                        <div className={s.buy}>
                          <button type="button" className={s.add} onClick={() => add(item.id)} aria-label={`Add ${item.name} to cart`}>Add</button>
                          <label><input type="checkbox" checked={compare.includes(item.id)} disabled={!compare.includes(item.id) && compare.length === 3} onChange={() => setCompare(toggle(compare, item.id))} />Compare</label>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {compare.length > 0 && (
              <section className={s.compare} aria-label="Compare products">
                <div className={s.bar}><h2>Side by side</h2><button type="button" className={s.link} onClick={() => setCompare([])}>Clear</button></div>
                <div>
                  {compare.map((id) => products.find((item) => item.id === id)!).map((item) => (
                    <article key={item.id}><h3>{item.name}</h3><Price item={item} /><dl>{item.specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></article>
                  ))}
                  {compare.length === 1 && <p>Tick a second product to compare it with this one.</p>}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <footer className={s.footer}>
        <div><h2>Come and try it</h2><p>Hermitageweg 00, Paramaribo<br />Mon to Sat, 09:00 – 19:00<br />Sunday, 10:00 – 15:00</p></div>
        <div><h2>Paying</h2><p>Bank transfer in SRD or USD<br />Card at the counter<br />Cash on delivery in Paramaribo</p></div>
        <div><h2>Something broken?</h2><p>Bring it with your order number. The repair desk is open until 17:00.</p></div>
        <nav aria-label="Footer"><a href="#/shop">All products</a><a href="#/account">My orders</a></nav>
      </footer>
      <DemoOutro />

      {cartOpen && (
        <DemoDialog label="Cart" className={s.cart} onClose={() => setCartOpen(false)}>
          <div className={s.cartIn}>
            <div className={s.bar}><h2>{ordered ? 'Order placed' : 'Cart'}</h2><button type="button" className={s.link} onClick={() => setCartOpen(false)}>Close</button></div>
            {ordered ? <><p>Order TM-20431 is on its way to the counter. This is a demo, so nothing was charged.</p><a href="#/account" className={s.primary} onClick={() => setCartOpen(false)}>Follow my orders</a></> : lines.length === 0 ? <p>Your cart is empty.</p> : (
              <>
                <ul>{lines.map((item) => (
                  <li key={item.id}>
                    <span className={s.thumb}><Image src={item.image} alt="" fill sizes="4rem" /></span>
                    <div><h3>{item.name}</h3><p>SRD {srd(item.price * cart[item.id])}</p></div>
                    <label>Qty <select value={cart[item.id]} onChange={(event) => setCart({ ...cart, [item.id]: Number(event.target.value) })}>{[0, 1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></label>
                  </li>
                ))}</ul>
                <p className={s.total}>Total <b>SRD {srd(total)}</b></p>
                <button type="button" className={s.primary} onClick={() => { setCart({}); setOrdered(true) }}>Order, pay by bank transfer</button>
              </>
            )}
          </div>
        </DemoDialog>
      )}
    </div>
  )
}
