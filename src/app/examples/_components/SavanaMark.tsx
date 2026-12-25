import type { CSSProperties } from 'react'

/** The Savana mark: a label-shaped arch holding a sun above the rim of a cup. */
export function SavanaMark({ className, style, raw }: { className?: string; style?: CSSProperties; raw?: boolean }) {
  const shape = <path fillRule="evenodd" fill="currentColor" d="M0 120V50a50 50 0 0 1 100 0v70ZM50 24a24 24 0 0 1 24 24H26a24 24 0 0 1 24-24ZM14 56h72c0 26-15 42-36 42S14 82 14 56Zm0 50h72v5H14Z" />
  if (raw) return shape
  return <svg viewBox="0 0 100 120" className={className} style={style} aria-hidden="true">{shape}</svg>
}
