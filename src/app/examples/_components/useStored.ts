import { useCallback, useMemo, useSyncExternalStore } from 'react'

const values = new Map<string, string | null>()
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } }

function read(key: string) {
  // A browser that blocks storage still keeps the value while the site is open.
  if (!values.has(key)) try { values.set(key, sessionStorage.getItem(key)) } catch { values.set(key, null) }
  return values.get(key) ?? null
}

/** State that survives Back, a reload and leaving the demo, for as long as the tab is open. `empty` must be a constant. */
export function useStored<T>(key: string, empty: T) {
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null)
  const value = useMemo(() => (raw ? (JSON.parse(raw) as T) : empty), [raw, empty])
  const set = useCallback((next: T) => {
    const text = JSON.stringify(next)
    values.set(key, text)
    try { sessionStorage.setItem(key, text) } catch { /* kept in memory */ }
    listeners.forEach((listener) => listener())
  }, [key])
  return [value, set] as const
}
