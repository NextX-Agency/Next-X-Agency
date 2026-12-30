import Image from 'next/image'
import { compareRows, difference, listed, products, srd, type Product } from './catalogue'
import s from './techmart.module.css'

export function Compare({ items, onToggle, onAdd, onClear }: { items: Product[]; onToggle: (id: string) => void; onAdd: (id: string) => void; onClear: () => void }) {
  const kind = items.at(-1)?.kind
  const others = products.filter((item) => !items.includes(item) && (!kind || item.kind === kind)).slice(0, 3)
  const same = items.every((item) => item.kind === kind)
  const best = [...items].sort((a, b) => a.price - b.price)
  return (
    <section className={s.compare}>
      <div className={s.bar}><a href="#/shop" data-return className={s.link}>Back to the shelves</a>{items.length > 0 && <button type="button" className={s.link} onClick={onClear}>Start again</button>}</div>
      <h1>{items.length > 1 ? 'What do you get for the difference?' : items.length ? 'Now pick one to put next to it' : 'Pick two products to compare'}</h1>

      {items.length > 1 && (
        <div className={s.verdict}>
          {best.slice(1).map((item, i) => {
            const { cheap, dear, extra, buys, keeps } = difference(best[i], item)
            return (
              <p key={item.id}>
                The {dear.name} {extra ? <>costs <b>SRD {srd(extra)}</b> more than the {cheap.name}. </> : <>costs the same as the {cheap.name}. </>}
                {!same ? 'They do different jobs, so look at what you need.' : <>
                  {buys.length ? <>For that you get {listed(buys)}. </> : 'On paper it does not do more. '}
                  {keeps.length > 0 && <>The {cheap.name} gives you {listed(keeps)}.</>}
                </>}
              </p>
            )
          })}
        </div>
      )}

      {items.length > 0 && (
        <div className={s.sheet} role="table" aria-label="Specifications side by side" style={{ '--n': items.length } as React.CSSProperties}>
          <div role="row" className={s.sheetHead}>
            {items.map((item) => (
              <div role="columnheader" key={item.id}>
                <a href={`#/product/${item.id}`}><span className={s.photo}><Image src={item.image} alt="" fill sizes="(min-width: 800px) 30vw, 50vw" /></span>{item.name}</a>
                <p className={s.price} data-sale={Boolean(item.was)}><small>SRD</small>{srd(item.price)}</p>
                <button type="button" className={s.add} aria-label={`Add ${item.name} to cart`} onClick={() => onAdd(item.id)}>Add to cart</button>
                <button type="button" className={s.link} aria-label={`Take ${item.name} out`} onClick={() => onToggle(item.id)}>Take out</button>
              </div>
            ))}
          </div>
          {compareRows(items).map((row) => (
            <div role="row" key={row.label} className={s.sheetRow}>
              <span role="rowheader">{row.label}</span>
              {row.cells.map((cell, i) => (
                <div role="cell" key={items[i].id} data-best={row.best === i}>
                  <b>{cell.text}</b>{row.best === i && <span className="sr-only"> (best)</span>}
                  {cell.share > 0 && <i style={{ '--share': cell.share } as React.CSSProperties} />}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {items.length < 3 && others.length > 0 && (
        <div className={s.others}>
          <h2>{items.length ? `Put another one next to it` : 'Start with one of these'}</h2>
          <ul>{others.map((item) => <li key={item.id}><button type="button" onClick={() => onToggle(item.id)}><Image src={item.image} alt="" width="96" height="96" /><span><b>{item.name}</b>SRD {srd(item.price)}</span></button></li>)}</ul>
        </div>
      )}
    </section>
  )
}
