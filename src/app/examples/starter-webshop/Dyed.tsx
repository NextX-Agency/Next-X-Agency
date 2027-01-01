'use client'

import Image from 'next/image'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cutOut, dye, toRgb } from './dye'
import type { Colour, Product } from './products'
import s from './bloom.module.css'

const photos = new Map<string, ImageData>()
const loading = new Map<string, Promise<ImageData>>()
const dyed = new Map<string, ImageData>()

function load(src: string) {
  if (!loading.has(src)) loading.set(src, (async () => {
    const image = new window.Image()
    image.src = src
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    context.drawImage(image, 0, 0)
    const data = context.getImageData(0, 0, canvas.width, canvas.height)
    photos.set(src, data)
    return data
  })())
  return loading.get(src)!
}

/** The photo with the fabric in this colour, drawn by the browser. */
export function Paint({ product, colour, cut, onReady }: { product: Product; colour: Colour; cut?: boolean; onReady?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    let gone = false
    const draw = (photo: ImageData) => {
      const canvas = ref.current
      if (!canvas || gone) return
      const key = `${product.id} ${colour.hex} ${cut}`
      let picture = dyed.get(key)
      if (!picture) {
        picture = new ImageData(new Uint8ClampedArray(photo.data), photo.width)
        // First: a blue dye would otherwise pass for backdrop.
        if (cut) cutOut(picture.data)
        if (colour !== product.colours[0]) dye(picture.data, picture.width, product.cloth, toRgb(colour.hex))
        dyed.set(key, picture)
      }
      canvas.width = picture.width
      canvas.height = picture.height
      canvas.getContext('2d')!.putImageData(picture, 0, 0)
      onReady?.()
    }
    const photo = photos.get(product.image)
    if (photo) draw(photo)
    else load(product.image).then(draw, () => {})
    return () => { gone = true }
  }, [product, colour, cut, onReady])
  return <canvas ref={ref} aria-hidden="true" />
}

/** The colour that is dry and the ones still rising over it: who changes their mind halfway dips a dress that is half dyed. */
export function useDip(colour: Colour) {
  const [dip, setDip] = useState({ dry: colour, wet: [] as Colour[] })
  if ((dip.wet.at(-1) ?? dip.dry) !== colour) setDip({ dry: dip.dry, wet: [...dip.wet, colour] })
  useEffect(() => {
    if (!dip.wet.length) return
    const timer = setTimeout(() => setDip((value) => ({ dry: value.wet.at(-1) ?? value.dry, wet: [] })), 1250)
    return () => clearTimeout(timer)
  }, [dip.wet])
  return dip
}

/** A product photo that is dipped in its next colour, from the hem up. */
export function Dyed({ product, colour, sizes, priority, alt = '' }: { product: Product; colour: Colour; sizes: string; priority?: boolean; alt?: string }) {
  const { dry, wet } = useDip(colour)
  return (
    <>
      <Image src={product.image} alt={alt} fill priority={priority} sizes={sizes} />
      {dry !== product.colours[0] && <Paint key={dry.hex} product={product} colour={dry} />}
      {wet.map((dye, i) => <div key={`${i} ${dye.hex}`} className={s.dip}><div><Paint product={product} colour={dye} /></div></div>)}
    </>
  )
}
