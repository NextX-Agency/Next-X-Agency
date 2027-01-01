'use client'

import { useEffect, useRef, useState } from 'react'
import { site } from '@/content/site'
import { cn } from '@/lib/utils'

const { lat, lng } = site.location
// COBE angles that put a coordinate at the centre of the visible disc.
const HOME_PHI = Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2)
const HOME_THETA = (lat * Math.PI) / 180 + 0.18

/**
 * The NextX globe. Held on Paramaribo, drifting a few degrees either side;
 * dragging turns it and it eases back home on release. Rendering stops while
 * the globe is off screen, and the library is only loaded when it is needed.
 */
export function Globe({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let globe: { update: (s: Record<string, unknown>) => void; destroy: () => void } | null = null
    let frame = 0
    let visible = false
    let disposed = false
    let width = 0

    // Pointer state: drag offset in radians, with velocity for the release.
    let dragging = false
    let lastX = 0
    let offset = 0
    let velocity = 0
    const start = performance.now()

    // The globe leans a little toward the cursor (fine pointers only).
    const lean = { x: 0, y: 0, tx: 0, ty: 0 }
    const fine = window.matchMedia('(pointer: fine)').matches && !reduced
    const onLook = (e: PointerEvent) => {
      lean.tx = (e.clientX / window.innerWidth - 0.5) * 0.5
      lean.ty = (e.clientY / window.innerHeight - 0.5) * 0.18
    }

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && !e.isPrimary) return
      dragging = true
      lastX = e.clientX
      velocity = 0
      canvas.setPointerCapture(e.pointerId)
      canvas.style.cursor = 'grabbing'
      run()
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = (e.clientX - lastX) / Math.max(width / 2, 200)
      lastX = e.clientX
      offset += dx * 2.2
      velocity = dx * 2.2
    }
    const onUp = () => {
      dragging = false
      canvas.style.cursor = 'grab'
    }

    // Phones get a lighter backing store: the globe is soft-lit, so 1.5x is enough.
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 2)
    // Phones draw every other frame while the globe drifts; under a finger it gets every frame.
    const minFrame = coarse ? 30 : 0
    let lastDraw = 0

    const measure = () => {
      width = canvas.offsetWidth
      run()
    }

    const tick = (now: number) => {
      frame = 0
      if (!globe || !visible || disposed) return
      const turning = dragging || Math.abs(offset) > 1e-3 || Math.abs(velocity) > 1e-3
      if (!turning && now - lastDraw < minFrame) {
        frame = requestAnimationFrame(tick)
        return
      }
      // Counted in frames of 1/60 s, so the globe eases equally fast on every screen.
      const frames = Math.min((now - lastDraw) / (1000 / 60), 4)
      lastDraw = now
      if (!dragging) {
        // Carry the flick a little, then spring back to Paramaribo.
        offset += velocity * frames
        velocity *= 0.9 ** frames
        offset *= 0.96 ** frames
      }
      const settled = !dragging && Math.abs(offset) < 1e-4 && Math.abs(velocity) < 1e-4
      const t = (now - start) / 1000
      const drift = reduced ? 0 : Math.sin(t * 0.18) * 0.28
      const follow = 1 - 0.96 ** frames
      lean.x += (lean.tx - lean.x) * follow
      lean.y += (lean.ty - lean.y) * follow
      // Paramaribo breathes: the marker swells and settles every few seconds.
      const pulse = reduced ? 0 : (Math.sin(t * 1.6) + 1) / 2
      globe.update({
        phi: HOME_PHI + drift + offset + lean.x,
        theta: HOME_THETA + lean.y,
        width: width * dpr,
        height: width * dpr,
        markers: [{ location: [lat, lng], size: 0.042 + pulse * 0.022, id: 'pbm' }],
      })
      // Reduced motion: draw once, then only while the visitor turns the globe.
      if (reduced && settled) return
      frame = requestAnimationFrame(tick)
    }

    const run = () => {
      if (!frame && visible && globe) frame = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      run()
    })
    const ro = new ResizeObserver(measure)

    measure()
    // The globe is decoration: wait until the page has settled so it never competes with the first paint.
    let timer = 0
    const boot = () =>
      import('cobe')
      .then(({ default: createGlobe }) => {
        if (disposed) return
        try {
          globe = createGlobe(canvas, {
            devicePixelRatio: dpr,
            width: width * dpr,
            height: width * dpr,
            phi: HOME_PHI,
            theta: HOME_THETA,
            dark: 1,
            diffuse: 1.1,
            mapSamples: coarse ? 14000 : 24000,
            mapBrightness: 3.4,
            mapBaseBrightness: 0.02,
            baseColor: [0.24, 0.225, 0.21],
            markerColor: [0.93, 0.37, 0.06],
            glowColor: [0.2, 0.11, 0.06],
            markers: [{ location: [lat, lng], size: 0.048, id: 'pbm' }],
            markerElevation: 0.01,
            opacity: 0.95,
          }) as typeof globe
        } catch {
          return // No WebGL: the globe is decorative, so the page simply goes without.
        }
        setReady(true)
        io.observe(canvas)
        ro.observe(canvas)
        run()
      })
      .catch(() => {})
    const afterLoad = () => {
      timer = window.setTimeout(boot, 800)
    }
    if (document.readyState === 'complete') afterLoad()
    else window.addEventListener('load', afterLoad, { once: true })

    if (fine) window.addEventListener('pointermove', onLook, { passive: true })
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)

    return () => {
      disposed = true
      window.removeEventListener('load', afterLoad)
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onLook)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      globe?.destroy()
    }
  }, [])

  return (
    <div className={cn('relative aspect-square', className)} aria-hidden="true">
      <canvas
        ref={canvasRef}
        className={cn(
          'size-full cursor-grab touch-pan-y transition-opacity duration-[1600ms] ease-out',
          ready ? 'opacity-100' : 'opacity-0'
        )}
      />
      <div className="globe-label pointer-events-none flex items-center gap-2 pb-3 pl-3">
        <span className="block h-px w-8 bg-accent" />
        <span className="globe-label-copy whitespace-nowrap"><strong>{site.location.country}</strong><small>{site.location.city}</small></span>
      </div>
    </div>
  )
}
