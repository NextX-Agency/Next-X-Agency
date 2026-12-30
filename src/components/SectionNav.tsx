'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * A bar under the header that follows the reader down a long page, marks the
 * section on screen and jumps to the others. It takes no room in the page.
 */
export function SectionNav({ sections, label }: { sections: { id: string; label: string }[]; label: string }) {
  const [active, setActive] = useState<string>()
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const read = () => {
      const passed = sections.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight * 0.4)
      setActive(passed.at(-1)?.id)
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [sections])

  // On a phone the bar is wider than the screen: keep the marked section in view.
  useEffect(() => {
    const row = list.current
    const item = active && row?.querySelector<HTMLElement>(`[href="#${active}"]`)
    if (row && item) row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2, behavior: 'smooth' })
  }, [active])

  return (
    <nav aria-label={label} className="nx-section-nav">
      <ul ref={list}>
        {sections.map((section) => (
          <li key={section.id}>
            <a href={`#${section.id}`} aria-current={active === section.id ? 'location' : undefined} className={cn(active === section.id && 'is-active')}>
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
