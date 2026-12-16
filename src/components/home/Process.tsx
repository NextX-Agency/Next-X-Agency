import { Arrow } from '@/components/Arrow'
import { Reveal } from '@/components/Reveal'

/** The same four steps for a brand, a website or software. */
const steps = ['Talk', 'Direction', 'Production', 'Launch']

export function Process() {
  return (
    <section className="section nx-defer" aria-labelledby="process-title">
      <Reveal className="wrap">
        <h2 id="process-title" className="nx-flow" aria-label="How we work: talk, direction, production, launch">
          {steps.map((step, i) => (
            // Each arrow stays on the line of the step it points to.
            <span key={step} aria-hidden="true" className="inline-flex items-center gap-[.4em] whitespace-nowrap">
              {i > 0 && <Arrow />}
              {step}
            </span>
          ))}
        </h2>
        <p className="t-lead mt-8 max-w-[36ch] md:mt-10">Scope, price and schedule are fixed before we start.</p>
      </Reveal>
    </section>
  )
}
