'use client'

import Image from 'next/image'
import { useRef, useState, type CSSProperties } from 'react'
import { paint, readWall, type Outline, type Wall } from './paint'
import s from './kader.module.css'

/** Runs on our own server, which limits how many photos one visitor and everybody together may send. */
const WALL_FINDER = 'https://www.shop-nextx.com/api/paint'
const LONGEST = 1120

/** The example is outlined already, so trying colours on it asks nobody anything. */
const example: { width: number; height: number; walls: Outline[]; skip: Outline[] } = {
  width: 1120, height: 739,
  walls: [[[54, 311], [88, 311], [88, 530], [54, 524]], [[89, 300], [449, 306], [449, 557], [89, 560]], [[449, 318], [887, 326], [887, 521], [449, 526]]],
  skip: [
    [[172, 341], [367, 341], [367, 471], [172, 471]], [[449, 367], [522, 367], [522, 473], [449, 473]], [[526, 367], [598, 367], [598, 536], [526, 536]],
    [[676, 371], [832, 371], [832, 470], [676, 470]], [[145, 350], [162, 350], [162, 378], [145, 378]], [[383, 352], [400, 352], [400, 380], [383, 380]],
    [[757, 313], [820, 313], [800, 342], [800, 548], [778, 548], [778, 342]],
  ],
}

const colours = [['yellow', '#eabf5c'], ['sand', '#d9c19c'], ['coral', '#dd8a6c'], ['brick red', '#a9492f'], ['mint', '#a9cfb6'], ['dark green', '#2f6249'], ['blue', '#9cc3cf'], ['lilac', '#b7a6cc']] as const
type Photo = { pixels: ImageData; wall: Wall }

const canvasOf = (width: number, height: number) => Object.assign(document.createElement('canvas'), { width, height })

function read(picture: CanvasImageSource, width: number, height: number, walls: Outline[], skip: Outline[]): Photo | undefined {
  const photo = canvasOf(width, height).getContext('2d', { willReadFrequently: true })!
  photo.drawImage(picture, 0, 0, width, height)
  const area = canvasOf(width, height).getContext('2d', { willReadFrequently: true })!
  for (const [outlines, colour] of [[walls, '#fff'], [skip, '#000']] as const)
    for (const outline of outlines) {
      area.fillStyle = colour
      area.beginPath()
      outline.forEach(([x, y]) => area.lineTo(x, y))
      area.fill()
    }
  const pixels = photo.getImageData(0, 0, width, height)
  const wall = readWall(pixels.data, area.getImageData(0, 0, width, height).data)
  return wall && { pixels, wall }
}

/** Another colour on the walls of a photo. Claude points out the walls once; the painting happens on the visitor's own phone. */
export function PaintTool({ onAsk }: { onAsk: (colour: string) => void }) {
  const picture = useRef<HTMLImageElement>(null)
  const under = useRef<HTMLCanvasElement>(null)
  const over = useRef<HTMLCanvasElement>(null)
  const photo = useRef<Photo>(undefined)
  const [size, setSize] = useState({ width: example.width, height: example.height })
  const [own, setOwn] = useState(false)
  const [colour, setColour] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  /** Rolls the new picture down over the one that is there. */
  const roll = ({ width, height }: ImageData, data: Uint8ClampedArray, calm = false) => {
    const [top, below] = [over.current!, under.current!]
    const settle = () => {
      Object.assign(below, { width, height })
      below.getContext('2d')!.drawImage(top, 0, 0)
    }
    top.getAnimations().forEach((running) => { running.onfinish = null; running.cancel(); settle() })
    Object.assign(top, { width, height })
    top.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(data), width, height), 0, 0)
    if (calm || matchMedia('(prefers-reduced-motion: reduce)').matches) return settle()
    top.animate({ clipPath: ['inset(0 0 100% 0)', 'inset(0)'] }, { duration: 900, easing: 'cubic-bezier(0.45, 0, 0.15, 1)' }).onfinish = settle
  }

  const show = async (name: string) => {
    setColour(name)
    if (!photo.current) {
      await picture.current!.decode()
      photo.current = read(picture.current!, example.width, example.height, example.walls, example.skip)
    }
    const { pixels, wall } = photo.current!
    const value = colours.find(([one]) => one === name)?.[1]
    roll(pixels, value ? paint(pixels.data, wall, value) : pixels.data)
  }

  const sendPhoto = async (file: File) => {
    setBusy(true)
    setNote('Looking for your walls.')
    const trouble = await (async () => {
      const bitmap = await createImageBitmap(file).catch(() => null)
      if (!bitmap) return 'We cannot open this photo. Try another one.'
      const scale = Math.min(1, LONGEST / Math.max(bitmap.width, bitmap.height))
      const [width, height] = [Math.round(bitmap.width * scale), Math.round(bitmap.height * scale)]
      const small = canvasOf(width, height)
      small.getContext('2d')!.drawImage(bitmap, 0, 0, width, height)
      const response = await fetch(WALL_FINDER, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ photo: small.toDataURL('image/jpeg', 0.82).split(',')[1], width, height }),
        signal: AbortSignal.timeout(45_000),
      })
      if (response.status === 429) return 'You have used your photos for now. The example house still takes every colour.'
      if (!response.ok) return 'That did not work. Try again later, or use the example house.'
      const { walls, skip }: { walls: Outline[]; skip: Outline[] } = await response.json()
      const found = read(small, width, height, walls, skip)
      if (!found) return 'We do not see an outside wall in this photo. Take one from the street, in daylight.'
      photo.current = found
      setSize({ width, height })
      setOwn(true)
      const first = colours[0]
      setColour(first[0])
      roll(found.pixels, found.pixels.data, true)
      roll(found.pixels, paint(found.pixels.data, found.wall, first[1]))
      return ''
    })().catch(() => 'That did not work. Check your connection and try again.')
    setNote(trouble)
    setBusy(false)
  }

  const backToExample = () => {
    photo.current = undefined
    setSize({ width: example.width, height: example.height })
    setOwn(false)
    setNote('')
    for (const canvas of [under.current!, over.current!]) canvas.width = 0
    show('')
  }

  return (
    <section id="paint" className={s.paint} aria-labelledby="paint-title">
      <div className={s.wall} style={{ aspectRatio: `${size.width} / ${size.height}` }} data-busy={busy}>
        <Image ref={picture} src="/demo-assets/kader-roof.webp" alt={own ? '' : `House in Kwatta with ${colour || 'white'} walls`} width={1120} height={739} sizes="(min-width: 50rem) 62vw, 100vw" />
        <canvas ref={under} width={0} height={0} {...(own ? { role: 'img', 'aria-label': `Your house${colour ? ` with ${colour} walls` : ''}` } : { 'aria-hidden': true })} />
        <canvas ref={over} width={0} height={0} aria-hidden="true" />
      </div>
      <div className={s.pots}>
        <h2 id="paint-title">Try a colour before you buy the paint</h2>
        <div role="group" aria-label="Wall colour">
          <span>{colour ? colour.replace(/^./, (letter) => letter.toUpperCase()) : 'As it is now'}</span>
          <button type="button" className={s.bare} aria-pressed={!colour} disabled={busy} onClick={() => show('')}>No paint</button>
          {colours.map(([name, value]) => <button key={name} type="button" aria-label={name} title={name} aria-pressed={colour === name} disabled={busy} style={{ '--c': value } as CSSProperties} onClick={() => show(name)} />)}
        </div>
        <label className={s.button} data-busy={busy}>
          {busy ? 'One moment' : own ? 'Use another photo' : 'Use a photo of your house'}
          <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; if (file) sendPhoto(file) }} />
        </label>
        <p role="status">{note}</p>
        {colour && <button type="button" className={s.plain} onClick={() => onAsk(colour)}>Ask the price of {colour} walls</button>}
        {own && <button type="button" className={s.plain} onClick={backToExample}>Back to the example house</button>}
        <p className={s.small}>An AI, Claude, finds the walls in your photo. We do not keep the photo. On your own website this tool is an extra.</p>
      </div>
    </section>
  )
}
