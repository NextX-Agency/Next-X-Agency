import { Fragment } from 'react'
import { Arrow } from '@/components/Arrow'
import { Reveal } from '@/components/Reveal'

/** The same four steps for a brand, a website or software. */
const steps = ['Talk', 'Direction', 'Production', 'Launch']

export function Process() {
  return (
    <section className="section nx-defer" aria-labelledby="process-title">
      <Reveal className="wrap">
        <h2 id="process-title" className="nx-eyebrow mb-8 md:mb-10">How we work</h2>
        <p className="nx-flow">
          {steps.map((step, i) => (
            <Fragment key={step}>
              {i > 0 && <Arrow />}
              <span>{step}</span>
            </Fragment>
          ))}
        </p>
        <p className="t-lead mt-8 max-w-[32ch] md:mt-10">Scope, price and schedule are fixed before we start.</p>
      </Reveal>
    </section>
  )
}
