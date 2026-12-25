'use client'

import Image from 'next/image'
import { useState } from 'react'
import { DemoDialog } from '../_components/DemoDialog'
import { DemoOutro } from '../_components/DemoOutro'
import s from './bloom.module.css'

type Product = { name: string; kind: string; price: number; sizes: string[]; image: string; note: string; fabric: string }
const products: Product[] = [
  { name: 'Red linen dress', kind: 'Dresses', price: 985, sizes: ['S', 'M', 'L', 'XL'], image: '/demo-assets/bloom-red-dress.webp', note: 'Wide cut, so the wind gets through.', fabric: 'Linen. Wash at 30, dry in the shade.' },
  { name: 'Linen overshirt', kind: 'Tops', price: 720, sizes: ['S', 'M', 'L'], image: '/demo-assets/bloom-overshirt.webp', note: 'For offices where the airco is always too cold.', fabric: 'Linen. Softer after every wash.' },
  { name: 'Olive trousers', kind: 'Trousers', price: 640, sizes: ['S', 'M', 'L', 'XL'], image: '/demo-assets/bloom-trousers.webp', note: 'Elastic at the back, pockets that hold a phone.', fabric: 'Linen and cotton.' },
  { name: 'Terracotta scarf', kind: 'Extras', price: 210, sizes: ['One size'], image: '/demo-assets/bloom-scarf-terracotta.webp', note: 'Hair, shoulders or around your bag.', fabric: 'Cotton, 90 by 90 cm.' },
  { name: 'Red top-handle bag', kind: 'Extras', price: 1450, sizes: ['One size'], image: '/demo-assets/bloom-bag.webp', note: 'Fits a wallet, keys, phone and a small umbrella.', fabric: 'Leather, with a removable strap.' },
  { name: 'White eyelet dress', kind: 'Dresses', price: 890, sizes: ['S', 'M', 'L'], image: '/demo-assets/bloom-white-dress.webp', note: 'Lined, so it does not show through.', fabric: 'Cotton. Iron on the inside.' },
]
const kinds = ['Everything', 'Dresses', 'Tops', 'Trousers', 'Extras']
const srd = (amount: number) => `SRD ${amount.toLocaleString('en-US')}`

type Line = { product: Product; size: string; count: number }

export default function BloomPage() {
  const [kind, setKind] = useState('Everything')
  const [open, setOpen] = useState<Product | null>(null)
  const [size, setSize] = useState('')
  const [bag, setBag] = useState<Line[]>([])
  const [bagOpen, setBagOpen] = useState(false)
  const [step, setStep] = useState<'bag' | 'details' | 'pay'>('bag')
  const shown = products.filter((item) => kind === 'Everything' || item.kind === kind)
  const total = bag.reduce((sum, line) => sum + line.product.price * line.count, 0)
  const count = bag.reduce((sum, line) => sum + line.count, 0)

  const view = (product: Product) => { setOpen(product); setSize(product.sizes.length === 1 ? product.sizes[0] : '') }
  const change = (target: Line, by: number) =>
    setBag((lines) => lines.map((line) => (line === target ? { ...line, count: line.count + by } : line)).filter((line) => line.count > 0))
  const add = (product: Product) => {
    setBag((lines) => {
      const same = lines.find((line) => line.product === product && line.size === size)
      return same ? lines.map((line) => (line === same ? { ...line, count: line.count + 1 } : line)) : [...lines, { product, size, count: 1 }]
    })
    setOpen(null)
    setStep('bag')
    setBagOpen(true)
  }

  return (
    <div className={s.site} id="top">
      <header className={s.header}>
        <nav aria-label="Bloom"><a href="#shop">Shop</a><a href="#order">How ordering works</a></nav>
        <a href="#top" className={s.logo}>Bloom</a>
        <button type="button" onClick={() => { setStep('bag'); setBagOpen(true) }}>Bag ({count})</button>
      </header>

      <main>
        <section className={s.hero}>
          <h1>Dressed for thirty degrees</h1>
          <div className={s.window}>
            {[products[0], products[2], products[5], products[1]].map((product) => (
              <button key={product.name} type="button" onClick={() => view(product)}>
                <Image src={product.image} alt="" fill priority sizes="(min-width: 700px) 25vw, 50vw" />
                <span>{product.name}<b>{srd(product.price)}</b></span>
              </button>
            ))}
          </div>
        </section>

        <section id="shop" className={s.shop}>
          <div className={s.shopHead}>
            <h2>The whole rail</h2>
            <div role="group" aria-label="Filter by kind">
              {kinds.map((item) => <button key={item} type="button" aria-pressed={kind === item} onClick={() => setKind(item)}>{item}</button>)}
            </div>
          </div>
          <ul className={s.grid}>
            {shown.map((product) => (
              <li key={product.name}>
                <button type="button" onClick={() => view(product)} aria-label={`View ${product.name}`}>
                  <span className={s.photo}><Image src={product.image} alt={product.name} fill sizes="(min-width: 900px) 33vw, 50vw" /></span>
                </button>
                <h3>{product.name}</h3>
                <b>{srd(product.price)}</b>
                <p>{product.sizes.join(' · ')}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="order" className={s.order}>
          <h2>Order today, wear it this weekend</h2>
          <div>
            <p><b>Pay by bank transfer.</b> You see our account number at the checkout. Send the receipt on WhatsApp and we pack your order.</p>
            <p><b>Collect or have it delivered.</b> Pick it up in the shop for free, or pay SRD 100 for delivery in Paramaribo.</p>
            <p><b>Wrong size?</b> Swap it within seven days, with the label still on.</p>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div>
          <p>Shop: Domineestraat 00, Paramaribo<br />Mon to Sat, 09:00 – 17:00</p>
          <p>WhatsApp 000-0000<br />@bloom.example</p>
          <nav aria-label="Footer"><a href="#shop">Shop</a><a href="#order">Paying and delivery</a><a href="#top">Back to the top</a></nav>
        </div>
        <p className={s.big} aria-hidden="true">Bloom</p>
      </footer>
      <DemoOutro />

      {open && (
        <DemoDialog label={open.name} className={s.detail} onClose={() => setOpen(null)}>
          <div className={s.detailIn}>
            <div className={s.detailPhoto}><Image src={open.image} alt={open.name} fill sizes="(min-width: 700px) 26rem, 100vw" /></div>
            <div>
              <button type="button" className={s.close} onClick={() => setOpen(null)}>Close</button>
              <h2>{open.name}</h2>
              <p className={s.price}>{srd(open.price)}</p>
              <p>{open.note}</p>
              <p>{open.fabric}</p>
              <div role="group" aria-label="Size" className={s.sizes}>
                {open.sizes.map((item) => <button key={item} type="button" aria-pressed={size === item} onClick={() => setSize(item)}>{item}</button>)}
              </div>
              <button type="button" className={s.primary} disabled={!size} onClick={() => add(open)}>{size ? 'Put in bag' : 'Choose a size'}</button>
            </div>
          </div>
        </DemoDialog>
      )}

      {bagOpen && (
        <DemoDialog label="Your bag" className={s.drawer} onClose={() => setBagOpen(false)}>
          <div className={s.drawerIn}>
            <button type="button" className={s.close} onClick={() => setBagOpen(false)}>Close</button>
            {step === 'pay' ? (
              <>
                <h2>Transfer {srd(total)}</h2>
                <dl>
                  <div><dt>Bank</dt><dd>Sample Bank N.V.</dd></div>
                  <div><dt>Account</dt><dd>00.00.00.000</dd></div>
                  <div><dt>Mention</dt><dd>BLOOM-1042</dd></div>
                </dl>
                <p>This is a demo order. Please do not transfer anything.</p>
                <button type="button" className={s.primary} onClick={() => { setBag([]); setBagOpen(false) }}>Finish the demo</button>
              </>
            ) : step === 'details' ? (
              <form onSubmit={(event) => { event.preventDefault(); setStep('pay') }}>
                <h2>Where does it go?</h2>
                <label>Name<input required autoComplete="name" /></label>
                <label>WhatsApp number<input required type="tel" autoComplete="tel" /></label>
                <label>Collect or deliver<select><option>Collect in the shop, free</option><option>Deliver in Paramaribo, SRD 100 on delivery</option></select></label>
                <button type="submit" className={s.primary}>Continue to payment</button>
                <button type="button" className={s.back} onClick={() => setStep('bag')}>Back to bag</button>
              </form>
            ) : (
              <>
                <h2>Your bag</h2>
                {bag.length === 0 ? <p>Nothing in here yet. The red dress is a good start.</p> : (
                  <>
                    <ul>
                      {bag.map((line) => (
                        <li key={line.product.name + line.size}>
                          <span className={s.thumb}><Image src={line.product.image} alt="" fill sizes="5rem" /></span>
                          <div><h3>{line.product.name}</h3><p>{line.size}</p><b>{srd(line.product.price * line.count)}</b></div>
                          <div className={s.count}>
                            <button type="button" aria-label={`One less ${line.product.name}`} onClick={() => change(line, -1)}>−</button>
                            <span>{line.count}</span>
                            <button type="button" aria-label={`One more ${line.product.name}`} onClick={() => change(line, 1)}>+</button>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <p className={s.total}>Total <b>{srd(total)}</b></p>
                    <button type="button" className={s.primary} onClick={() => setStep('details')}>Check out</button>
                  </>
                )}
              </>
            )}
          </div>
        </DemoDialog>
      )}
    </div>
  )
}
