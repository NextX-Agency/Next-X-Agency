import { srd } from './catalogue'
import s from './techmart.module.css'

/** An amount on the same wheels as the price board, small enough for the cart. Counted from the right, so the units stay the units. */
export function Roll({ amount }: { amount: number }) {
  const signs = [...srd(amount)]
  return (
    <>
      <span className="sr-only">{srd(amount)}</span>
      <span className={s.roll} aria-hidden="true">
        {signs.map((sign, i) => (sign === ',' ? sign : <i key={signs.length - i} style={{ '--digit': sign } as React.CSSProperties}>{sign}</i>))}
      </span>
    </>
  )
}
