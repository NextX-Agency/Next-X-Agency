'use client'

import { useEffect, useState } from 'react'

/** The parts of the article, with the one being read marked. */
export function ArticleContents({ headings, label }: { headings: { id: string; text: string }[]; label: string }) {
  const [active, setActive] = useState<string>()

  useEffect(() => {
    const read = () => {
      const passed = headings.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight * 0.35)
      setActive(passed.at(-1)?.id)
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [headings])

  return (
    <nav className="nx-contents" aria-label={label}>
      <ul>
        {headings.map(({ id, text }) => (
          <li key={id}><a href={`#${id}`} aria-current={active === id ? 'location' : undefined}>{text}</a></li>
        ))}
      </ul>
    </nav>
  )
}

export function CopyLink({ url, labels }: { url: string; labels: { idle: string; done: string; failed: string } }) {
  const [label, setLabel] = useState(labels.idle)
  return (
    <button
      type="button"
      className="btn btn-quiet"
      onClick={() => navigator.clipboard.writeText(url).then(() => setLabel(labels.done), () => setLabel(labels.failed))}
    >
      <span aria-live="polite">{label}</span>
    </button>
  )
}
