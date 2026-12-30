'use client'

import { useId, useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { Arrow } from '@/components/Arrow'
import { exampleCategories, type Example, type ExampleGroup } from '@/content/examples'
import { cn } from '@/lib/utils'
import { WantThis } from './WantThis'

const ease = [0.2, 0.7, 0.1, 1] as const

// The address is read when the page opens; after that the chips lead.
const never = () => () => {}
const categoryInUrl = () => new URLSearchParams(window.location.search).get('category')

/**
 * Links to the demos do not prefetch: each demo brings its own fonts.
 * The concept lab as one filterable grid. Server-rendered with every concept
 * visible, so the categories only narrow the list once JavaScript runs.
 * The full list keeps its category in the address, so Back from a demo finds
 * it again; a teaser (`limit`) leaves the address of its page alone.
 */
export function ConceptBrowser({
  items,
  limit,
  packages,
  priorityFirst = false,
  headingLevel: Heading = 'h3',
  last,
}: {
  items: Example[]
  /** Show at most this many per filter (homepage teaser). */
  limit?: number
  /** Package name and price per slug, shown on the card. */
  packages?: Record<string, string>
  priorityFirst?: boolean
  /** The cards sit one level under the page's own heading: h2 on /examples, h3 under a section heading. */
  headingLevel?: 'h2' | 'h3'
  /** A closing tile after the concepts, whatever the filter. */
  last?: React.ReactNode
}) {
  const [picked, setPicked] = useState<ExampleGroup | 'all' | null>(null)
  const requested = useSyncExternalStore(never, categoryInUrl, () => null)
  const listId = useId()
  const categories = exampleCategories.filter((category) => items.some((item) => item.group === category.id))
  const filter = picked ?? (limit ? undefined : categories.find((category) => category.id === requested)?.id) ?? 'all'
  const pick = (id: ExampleGroup | 'all') => {
    setPicked(id)
    if (limit) return
    const url = new URL(window.location.href)
    if (id === 'all') url.searchParams.delete('category')
    else url.searchParams.set('category', id)
    window.history.replaceState(null, '', url)
  }
  const filtered = filter === 'all' ? items : items.filter((item) => item.group === filter)
  const visible = limit ? filtered.slice(0, limit) : filtered
  const active = exampleCategories.find((category) => category.id === filter)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div role="group" aria-label="Filter concepts by category" aria-controls={listId} className="nx-chips">
          {[{ id: 'all' as const, label: 'All' }, ...categories].map((category) => {
            const count = category.id === 'all' ? items.length : items.filter((item) => item.group === category.id).length
            const pressed = filter === category.id
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => pick(category.id)}
                className={cn('nx-chip', pressed && 'is-active')}
              >
                {pressed && (
                  <motion.span layoutId={`${listId}-chip`} className="nx-chip-bg" transition={{ type: 'spring', stiffness: 420, damping: 42 }} />
                )}
                <span className="relative">{category.label}</span>
                <span className="nx-chip-count relative">{count}</span>
              </button>
            )
          })}
        </div>
        <p className="t-small min-h-[1.5em] max-w-[40ch]" aria-live="polite">
          {active?.line}
        </p>
      </div>

      <motion.ul id={listId} layout className="nx-concept-list mt-10 md:mt-14">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((example, index) => (
            <motion.li
              key={example.slug}
              layout
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
              transition={{ duration: 0.55, ease, delay: index * 0.05 }}
              className="nx-concept"
            >
              <Link href={`/examples/${example.slug}`} prefetch={false} className="nx-concept-media group">
                <Image
                  src={example.image}
                  alt={`Screenshot of the ${example.business} concept demo`}
                  fill
                  sizes="(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw"
                  priority={priorityFirst && index === 0}
                  className="object-cover object-top"
                />
                <span className="nx-pill-label">Fictional brand</span>
                <span className="nx-concept-open" aria-hidden="true">
                  <Arrow />
                </span>
              </Link>
              <div className="mt-5 flex items-baseline justify-between gap-4">
                <Heading className="t-h3">
                  <Link href={`/examples/${example.slug}`} prefetch={false} className="link-line">{example.business}</Link>
                </Heading>
                <span className="shrink-0 text-[0.8125rem] font-semibold text-fg-2">{example.kind}</span>
              </div>
              <p className="t-small mt-2 max-w-[44ch]">{example.summary}</p>
              {packages?.[example.slug] && <p className="mt-3 text-[0.9375rem] font-semibold">{packages[example.slug]}</p>}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <WantThis example={example} label="I want this" variant="quiet" />
                <Link href={`/examples/${example.slug}`} prefetch={false} className="link-arrow link-line text-[0.9375rem]">Open demo <Arrow /></Link>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
        {last && <motion.li layout className="nx-concept">{last}</motion.li>}
      </motion.ul>
    </div>
  )
}
