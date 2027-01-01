'use client'

import Link from 'next/link'
import { useStrip } from '@/components/work/PosterStrip'

/** The businesses we made published work for, as one moving line of names. Each opens its project. */
export function ClientStrip({ clients }: { clients: { name: string; href: string }[] }) {
  const { ref, paused, setPaused } = useStrip()
  // Two rounds per copy: the names together are narrower than a wide screen.
  const row = (copy: number) =>
    clients.map(({ name, href }) => (
      <Link key={`${copy}-${href}`} href={href} className={copy ? 'nx-client nx-marquee-copy' : 'nx-client'} aria-hidden={copy > 0 || undefined} tabIndex={copy ? -1 : undefined}>
        {name}
      </Link>
    ))

  return (
    <section data-theme="dark" className="nx-clients" aria-labelledby="clients-title">
      <div className="wrap flex items-center justify-between">
        <h2 id="clients-title" className="text-[0.9375rem] font-semibold text-fg-2">Made for</h2>
        <button type="button" className="min-h-11 text-[0.875rem] font-semibold text-fg-2 transition-colors hover:text-fg motion-reduce:hidden" onClick={() => setPaused(!paused)}>
          {paused ? 'Play' : 'Pause'}<span className="sr-only"> the moving names</span>
        </button>
      </div>
      <div ref={ref} className="nx-marquee" data-paused={paused}>
        <div className="nx-marquee-track">{[0, 1, 2, 3].map(row)}</div>
      </div>
    </section>
  )
}
