'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { findExample } from '@/content/examples'
import { WantThis } from '@/components/concepts/WantThis'
import { allServices, formatPrice } from '@/content/services'

/**
 * Shared frame for the fictional client sites. The right side turns interest
 * into a conversation: one tap opens WhatsApp with this concept named.
 */
export function ExampleBar() {
  const slug = usePathname().split('/')[2] ?? ''
  const example = findExample(slug)
  const service = allServices.find((item) => item.id === example?.serviceId)

  // A plain #link adds a history entry without Next's state, and Next then ignores Back to it.
  useEffect(() => {
    const adopt = () => {
      if (!history.state) history.replaceState(null, '', location.href)
    }
    window.addEventListener('hashchange', adopt)
    return () => window.removeEventListener('hashchange', adopt)
  }, [])

  return (
    <div
      className="demo-chrome sticky top-0 z-[60] border-b border-white/10 bg-[#11110f]/95 text-[#f4f1ea] backdrop-blur"
      style={{ fontFamily: 'var(--font-archivo), system-ui, sans-serif', letterSpacing: 'normal' }}
    >
      <div className="flex min-h-14 items-center justify-between gap-3 px-3 sm:px-6">
        <Link
          href="/examples"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-3.5 text-[0.875rem] font-semibold transition-colors hover:bg-white/10"
        >
          <span aria-hidden="true">←</span> Concepts
        </Link>
        <p className="hidden truncate text-[0.875rem] text-white/70 md:block">
          Concept demo, fictional brand{service && <>. <b className="font-semibold text-white">{service.name}, {formatPrice(service.price)}</b></>}
        </p>
        {example ? (
          <WantThis example={example} className="!min-h-11 shrink-0" label="I want something like this" shortLabel="I want this" />
        ) : (
          <Link href="/contact" className="btn btn-sm btn-primary !min-h-11 shrink-0">Talk to us</Link>
        )}
      </div>
    </div>
  )
}
