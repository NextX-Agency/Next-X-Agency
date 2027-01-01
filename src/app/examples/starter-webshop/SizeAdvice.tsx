import { advise, fits, hemAt, sizes } from './size'
import type { Product } from './products'
import s from './bloom.module.css'

export type Body = { usual: string; step: number; height: number }
const shortest = 145
const tallest = 195

/** Two taps and a tape measure. The answer follows along, and the shop remembers it for the next piece. */
export function SizeAdvice({ product, body, onBody, children }: { product: Product; body: Body; onBody: (body: Body) => void; children: React.ReactNode }) {
  const answer = body.usual ? advise(product, body.usual, body.step) : undefined
  const hem = product.length && `At ${body.height} cm it ends ${hemAt(product.length, body.height)}.`
  return (
    <details className={s.advice}>
      <summary>Which size am I?</summary>
      <div>
        <div role="group" aria-labelledby="usual">
          <h3 id="usual">What do you usually wear?</h3>
          <div className={s.sizes}>{sizes.map((size) => <button key={size} type="button" aria-pressed={body.usual === size} onClick={() => onBody({ ...body, usual: size })}>{size}</button>)}</div>
        </div>
        <div role="group" aria-labelledby="fit">
          <h3 id="fit">How do you like it?</h3>
          <div className={s.sizes}>{fits.map(({ label, step }) => <button key={label} type="button" aria-pressed={body.step === step} onClick={() => onBody({ ...body, step })}>{label}</button>)}</div>
        </div>
        {hem && (
          <div>
            <label htmlFor="height">How tall are you? <b>{body.height} cm</b></label>
            <div className={s.tape}>
              <div aria-hidden="true">{[150, 160, 170, 180, 190].map((cm) => <span key={cm} style={{ left: `${((cm - shortest) / (tallest - shortest)) * 100}%` }}>{cm}</span>)}</div>
              <input id="height" type="range" min={shortest} max={tallest} value={body.height} aria-valuetext={`${body.height} cm. ${hem}`} onChange={(event) => onBody({ ...body, height: Number(event.target.value) })} />
            </div>
            <p>{hem}</p>
          </div>
        )}
        <p role="status" className={s.answer}>{answer && <span key={answer.why}>{answer.size && <b>Take {answer.size}</b>}{answer.why}</span>}</p>
        <details><summary>Measure yourself instead</summary><div>{children}</div></details>
      </div>
    </details>
  )
}
