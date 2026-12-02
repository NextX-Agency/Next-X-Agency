import Image from 'next/image'
import type { ProjectImage } from '@/content/projects'
import { Parallax } from '@/components/Parallax'
import { cn } from '@/lib/utils'

/**
 * Printed pieces fanned out like a hand of cards, the middle one on top.
 * Each card sits in its own parallax layer, so the outer cards drift further
 * than the centre as the page scrolls. The outermost pair is hidden on small
 * screens, where five posters would be too small to read.
 */
export function PosterFan({
  images,
  className,
  sizes = '(min-width: 48rem) 24vw, 40vw',
  priority = false,
  decorative = true,
  depth = 0,
}: {
  images: ProjectImage[]
  className?: string
  sizes?: string
  priority?: boolean
  /** True where the fan repeats work that is described elsewhere on the page. */
  decorative?: boolean
  /** Parallax travel in pixels for the outermost cards; 0 keeps the fan still. */
  depth?: number
}) {
  const middle = (images.length - 1) / 2

  return (
    <div className={cn('nx-fan', className)}>
      {images.map((image, i) => {
        const offset = i - middle
        const distance = Math.abs(offset)
        const card = (
          <span className="nx-fan-card">
            <Image
              src={image.src}
              alt={decorative ? '' : image.alt}
              fill
              priority={priority && distance === 0}
              sizes={sizes}
              className="object-cover"
            />
          </span>
        )
        const style = { '--o': offset, '--d': distance, zIndex: 10 - Math.ceil(distance) } as React.CSSProperties
        const slot = cn('nx-fan-slot', distance >= 2 && 'nx-fan-outer')
        return depth ? (
          <Parallax key={image.src} className={slot} distance={depth * (0.35 + distance * 0.45)}>
            <span style={style} className="nx-fan-pose">{card}</span>
          </Parallax>
        ) : (
          <span key={image.src} className={slot}>
            <span style={style} className="nx-fan-pose">{card}</span>
          </span>
        )
      })}
    </div>
  )
}
