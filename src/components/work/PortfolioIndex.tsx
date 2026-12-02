'use client'

import { useId, useState } from 'react'
import { motion } from 'framer-motion'
import { disciplines, type Discipline } from '@/content/disciplines'
import type { Project } from '@/content/projects'
import { ProjectShowcase } from './ProjectShowcase'
import { cn } from '@/lib/utils'

/**
 * The portfolio as a run of project stages. A discipline filter appears once
 * work from more than one discipline is published. It sits in the dark page
 * header and uses the same chips as the Concept Lab.
 */
export function PortfolioIndex({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Discipline | 'all'>('all')
  const chipId = useId()
  const available = disciplines.filter((d) => projects.some((p) => p.discipline === d.id))
  const visible = filter === 'all' ? projects : projects.filter((p) => p.discipline === filter)

  return (
    <>
      {available.length > 1 && (
        <div data-theme="dark">
          <div role="group" aria-label="Filter work by discipline" className="wrap nx-chips pb-12 md:pb-16">
            {[{ id: 'all' as const, word: 'All' }, ...available].map((d) => {
              const pressed = filter === d.id
              const count = d.id === 'all' ? projects.length : projects.filter((p) => p.discipline === d.id).length
              return (
                <button key={d.id} type="button" aria-pressed={pressed} onClick={() => setFilter(d.id)} className={cn('nx-chip', pressed && 'is-active')}>
                  {pressed && <motion.span layoutId={`${chipId}-chip`} className="nx-chip-bg" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  <span className="relative">{d.word}</span>
                  <span className="nx-chip-count relative">{count}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div aria-live="polite">
        {visible.map((project, i) => (
          <ProjectShowcase key={project.slug} project={project} flip={i % 2 === 1} headingLevel="h2" priority={i === 0} />
        ))}
      </div>
    </>
  )
}
