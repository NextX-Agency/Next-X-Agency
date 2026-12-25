import { useEffect, useRef, useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/**
 * Pages inside one demo, addressed as #/name, so the browser's back button and
 * shared links work the way they would on the real site.
 */
export function useDemoPage(home: string) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => '')
  const page = hash.startsWith('#/') ? hash.slice(2) || home : home
  const previous = useRef(page)
  useEffect(() => {
    if (previous.current === page) return
    previous.current = page
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [page])
  return page
}
