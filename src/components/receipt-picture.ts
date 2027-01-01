import type { Receipt } from '@/content/price-builder'
import { formatPrice } from '@/content/services'

/** Words onto lines no wider than `room`. A single word that is too wide keeps its own line. */
export function wrap(text: string, room: number, width: (text: string) => number) {
  const lines: string[] = []
  for (const word of text.split(' ')) {
    const longer = lines.length ? `${lines.at(-1)} ${word}` : word
    if (lines.length && width(longer) <= room) lines[lines.length - 1] = longer
    else lines.push(word)
  }
  return lines
}

let logo: Promise<HTMLImageElement> | undefined
export function loadLogo() {
  return (logo ??= (async () => {
    const image = new Image()
    image.src = '/brand/nextx-logo-black.png'
    await image.decode()
    return image
  })().catch((error) => {
    logo = undefined
    throw error
  }))
}

const WIDTH = 1080
const EDGE = 90
const PAD = 70
const TOOTH = 30

/** The receipt as a PNG on the brand orange, drawn in the visitor's own browser. `paper` lends its typeface and the site's colours. */
export async function receiptPicture({ lines, oneTime, monthly, firstYear, quoted }: Receipt, paper: HTMLElement) {
  const style = getComputedStyle(paper)
  const [mark] = await Promise.all([loadLogo(), document.fonts.load(`500 40px ${style.fontFamily}`)])
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')!
  const left = EDGE + PAD
  const right = WIDTH - left

  /** Writes everything below `top` and returns where it ends. */
  const write = (top: number) => {
    let y = top
    context.textBaseline = 'top'
    const row = (text: string, price = '', size = 30, weight = 400, colour = style.color) => {
      context.font = `${weight} ${size}px ${style.fontFamily}`
      context.fillStyle = colour
      const width = (part: string) => context.measureText(part).width
      context.textAlign = 'right'
      context.fillText(price, right, y)
      context.textAlign = 'left'
      for (const line of wrap(text, right - left - (price ? width(price) + 30 : 0), width)) {
        context.fillText(line, left, y)
        y += size * 1.45
      }
    }
    const height = (300 * mark.naturalHeight) / mark.naturalWidth
    context.drawImage(mark, (WIDTH - 300) / 2, y, 300, height)
    y += height + 70
    for (const { name, detail, price } of lines) {
      row(name, formatPrice(price))
      if (detail) row(detail, '', 26, 400, '#56514b')
      y += 12
    }
    y += 30
    if (oneTime) row('One-time', formatPrice(oneTime), 42, 500)
    if (monthly) row('Monthly', formatPrice({ ...monthly, unit: undefined }), 42, 500)
    if (firstYear) row('First 12 months', formatPrice(firstYear))
    if (quoted.length) { y += 24; row(`Quoted separately: ${quoted.join(', ')}.`) }
    y += 40
    const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    row(`An estimate with the prices of ${today}. The final price is fixed before we start.`, '', 26, 400, '#56514b')
    y += 24
    row('nextxagency.com/services', '', 30, 500)
    return y
  }

  const end = write(EDGE + PAD) + PAD
  canvas.width = WIDTH
  canvas.height = Math.ceil(end + TOOTH + EDGE)
  context.fillStyle = style.getPropertyValue('--orange')
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = '#fff'
  context.beginPath()
  context.moveTo(WIDTH - EDGE, EDGE)
  context.lineTo(EDGE, EDGE)
  for (let x = EDGE; x < WIDTH - EDGE; x += TOOTH) {
    context.lineTo(x, end)
    context.lineTo(x + TOOTH / 2, end + TOOTH / 2)
  }
  context.lineTo(WIDTH - EDGE, end)
  context.fill()
  write(EDGE + PAD)

  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
  return new File([blob!], 'nextx-receipt.png', { type: 'image/png' })
}

/** The share sheet on a phone; a download everywhere else. */
export async function sharePicture(file: File) {
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      return await navigator.share({ files: [file] })
    } catch (error) {
      // Closing the share sheet is a choice, not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}
