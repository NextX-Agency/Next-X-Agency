'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { RowsPhotoAlbum } from 'react-photo-album'
import 'react-photo-album/rows.css'
import 'yet-another-react-lightbox/styles.css'
import { useReducedMotion } from 'framer-motion'
import type { LightboxExternalProps } from 'yet-another-react-lightbox'
import type { ProjectImage } from '@/content/projects'

// The viewer and its zoom only load once somebody opens a picture.
const Lightbox = dynamic(
  async () => {
    const [{ default: Viewer }, { default: Zoom }] = await Promise.all([
      import('yet-another-react-lightbox'),
      import('yet-another-react-lightbox/plugins/zoom'),
    ])
    const plugins = [Zoom]
    return function ZoomLightbox(props: LightboxExternalProps) {
      return <Viewer {...props} plugins={plugins} />
    }
  },
  { ssr: false },
)

/**
 * Full-screen viewing for a set of pictures. Opening adds a step to the
 * browser history, so Back closes the viewer instead of leaving the page.
 */
export function useViewer(slides: ProjectImage[], noun: 'image' | 'piece') {
  const [index, setIndex] = useState(-1)
  const reduced = useReducedMotion()

  useEffect(() => {
    const onBack = () => setIndex(-1)
    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [])

  const open = (at: number) => {
    // A second tap while the viewer still loads must not add a second step.
    if (index < 0) window.history.pushState({ viewer: true }, '')
    setIndex(at)
  }
  const close = () => {
    setIndex(-1)
    if (window.history.state?.viewer) window.history.back()
  }

  const viewer = index >= 0 && (
    <Lightbox
      open
      index={index}
      close={close}
      slides={slides}
      controller={{ aria: true, closeOnPullDown: true, closeOnBackdropClick: true }}
      animation={reduced ? { fade: 0, swipe: 0, navigation: 0, zoom: 0 } : undefined}
      labels={{ Close: 'Close', Next: `Next ${noun}`, Previous: `Previous ${noun}` }}
    />
  )
  return { open, viewer }
}

export function ProjectGallery({
  images,
  layout = 'editorial',
}: {
  images: ProjectImage[]
  layout?: 'editorial' | 'album'
}) {
  const { open, viewer } = useViewer(images, 'image')
  if (!images.length) return null
  return (
    <div className="project-gallery">
      {layout === 'album' ? (
        <RowsPhotoAlbum
          photos={images}
          targetRowHeight={350}
          defaultContainerWidth={1200}
          onClick={({ index }) => open(index)}
          render={{
            image: (props, { photo, width, height }) => (
              <Image
                src={photo.src}
                alt={photo.alt ?? ''}
                width={width}
                height={height}
                sizes="(min-width: 768px) 50vw, 100vw"
                style={props.style}
              />
            ),
          }}
        />
      ) : (
        <div className="editorial-gallery">
          {images.map((image, i) => (
            <figure
              key={image.src}
              className={
                image.width < image.height ? 'gallery-portrait' : undefined
              }
            >
              <button
                type="button"
                className="gallery-open group"
                aria-label={`Enlarge image ${i + 1}: ${image.alt}`}
                onClick={() => open(i)}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes="(min-width: 768px) 70vw, 100vw"
                />
                <span className="gallery-enlarge" aria-hidden="true">
                  ↗
                </span>
              </button>
              <figcaption className="mt-3 text-[0.875rem] font-medium text-fg-2">
                {image.caption ?? image.alt}
                {image.credit && ` · ${image.credit}`}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      {viewer}
    </div>
  )
}
