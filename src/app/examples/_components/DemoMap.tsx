/** A drawn street map with one pin. Colours come from the demo's own CSS variables. */
export function DemoMap({ street, crossing, place }: { street: string; crossing: string; place: string }) {
  const id = `map-${place.replace(/\W/g, '')}`
  return (
    <svg viewBox="0 0 640 420" role="img" aria-label={`Map: ${place}, ${street} near ${crossing}`} preserveAspectRatio="xMidYMid slice">
      <rect width="640" height="420" fill="var(--map-land)" />
      <path d="M-20 60C90 20 150 90 260 40S470-30 660 30V-20H-20Z" fill="var(--map-water)" />
      <path d="M410 250h130v110H410z" fill="var(--map-park)" />
      <g fill="none" stroke="var(--map-road)" strokeLinecap="round">
        <path id={id} d="M-20 250C140 225 320 215 660 170" strokeWidth="26" />
        <path d="M250-20C270 130 300 280 285 440" strokeWidth="20" />
        <path d="M-20 130C120 120 200 130 264 118M285 330C400 322 520 390 660 380M100 135 120 440M400 212 392 440M545 188 560 440M470 20 500 192M385 40l25 168M-20 350l300-18" strokeWidth="9" />
      </g>
      <g fill="var(--map-label)" fontSize="15" fontWeight="600">
        <text dy="5"><textPath href={`#${id}`} startOffset="66%">{street}</textPath></text>
        <text transform="translate(279 262) rotate(88)" dy="5">{crossing}</text>
      </g>
      <g transform="translate(345 208)">
        <path d="M0 0C-9-20-24-28-24-46a24 24 0 0 1 48 0C24-28 9-20 0 0Z" fill="var(--map-pin)" />
        <circle cy="-46" r="9" fill="var(--map-land)" />
        <text x="34" y="-42" fontSize="19" fontWeight="700" fill="var(--map-label)">{place}</text>
      </g>
    </svg>
  )
}
