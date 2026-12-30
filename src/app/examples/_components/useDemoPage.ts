import { useEffect, useRef, useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** Where the visitor was on each page, for the back button. One demo is open at a time. */
const places = new Map<string, number>()

/** Opens a page of the demo from code, at the top, as a click on a link would. */
export function openDemoPage(page: string) {
  places.delete(page)
  window.location.hash = `#/${page}`
}

/**
 * Pages inside one demo, addressed as #/name, so the browser's back button and
 * shared links work the way they would on the real site. A click opens a page at
 * the top, also the page you are on; going back returns you to where you were.
 */
export function useDemoPage(home: string) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => '')
  const page = hash.startsWith('#/') ? hash.slice(2) || home : home
  const previous = useRef(page)

  useEffect(() => () => places.clear(), [])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return
      const link = event.target instanceof Element && event.target.closest('a[href^="#/"]')
      if (!link) return
      const target = link.getAttribute('href')!.slice(2)
      if (target === page) return window.scrollTo({ top: 0, behavior: 'instant' })
      places.set(page, window.scrollY)
      // A "back to the list" link carries data-return and lands where the visitor left the list.
      if (!link.hasAttribute('data-return')) places.delete(target)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [page])

  useEffect(() => {
    if (previous.current === page) return
    previous.current = page
    window.scrollTo({ top: places.get(page) ?? 0, behavior: 'instant' })
  }, [page])
  return page
}
