/** The pure part of NameStudio: cleaning a typed name, readable colours and fitting letters to a piece. */

export const DEFAULT_NAME = 'Your business'
export const MAX_NAME = 28

export const INK = '#0e0d0c'
export const PAPER = '#f2f0eb'

export const studioColours = [
  { name: 'Green', value: '#0e6b4a' },
  { name: 'Orange', value: '#ff5a00' },
  { name: 'Yellow', value: '#ffc629' },
  { name: 'Blue', value: '#1f3fd6' },
  { name: 'Pink', value: '#ff9fc0' },
  { name: 'Plum', value: '#4a1942' },
]

/** Letters as people see them, so an emoji or a loose accent is never cut in half. */
function graphemes(text: string) {
  return 'Segmenter' in Intl
    ? Array.from(new Intl.Segmenter('en').segment(text), ({ segment }) => segment)
    : Array.from(text)
}

export function cleanName(raw: string) {
  const name = raw
    .replace(/\s+/g, ' ')
    // Control characters, broken emoji halves, invisible spaces and marks that flip the reading direction.
    .replace(/[\p{Cc}\p{Cs}\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069]/gu, '')
    .trim()
  return /[\p{L}\p{N}\p{P}\p{S}]/u.test(name) ? graphemes(name).slice(0, MAX_NAME).join('').trim() : DEFAULT_NAME
}

export function initialOf(name: string) {
  const letters = graphemes(name)
  const first = letters.find((letter) => /[\p{L}\p{N}]/u.test(letter)) ?? letters[0]
  return graphemes(first.toUpperCase())[0]
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio of two #rrggbb colours. */
export function contrast(a: string, b: string) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (light + 0.05) / (dark + 0.05)
}

/** Ink or paper, whichever reads best on this colour. */
export function readableOn(colour: string) {
  return contrast(colour, INK) >= contrast(colour, PAPER) ? INK : PAPER
}

/** `factor` is the widest a letter gets compared with `wide`, measured from the font files. `poster` sets capitals only. */
export const faces = {
  wide: { factor: 1, tracking: -0.045, leading: 1 },
  mark: { factor: 0.91, tracking: 0, leading: 0.72 },
  poster: { factor: 0.585, tracking: -0.015, leading: 0.82 },
  text: { factor: 0.78, tracking: -0.035, leading: 0.98 },
}
export type Face = keyof typeof faces

/** Width in em of one letter in Archivo at its widest. */
function letterWidth(letter: string) {
  if (/['’‘ .,:;ijl]/.test(letter)) return 0.38
  if (/[I!|]/.test(letter)) return 0.46
  if (/[/()rft-]/.test(letter)) return 0.56
  if (/["“”–]/.test(letter)) return 0.81
  if (/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(letter)) return 2.4
  const composed = letter.normalize('NFC').codePointAt(0)!
  // Outside Latin another font steps in that ignores our widths: leave room for its widest letter.
  if (composed > 0xff) return 1.8
  const base = letter.normalize('NFD')[0]
  if (/[mwMW@%Ææ]/.test(base)) return 1.27
  if (/[BEFJLPSTYZ]/.test(base)) return 0.93
  return /[A-Z&Ø+#]/.test(base) ? 1.02 : 0.81
}

export function textWidth(text: string, face: Face) {
  const { factor, tracking } = faces[face]
  return graphemes(text).reduce((sum, letter) => sum + letterWidth(letter) * factor + tracking, 0)
}

type Room = { width: number; height: number; maxSize?: number; maxLines?: number; even?: boolean }

/** Every way to set the words on at most `max` lines. */
function breaks(words: string[], max: number): string[][] {
  const ways = [[words.join(' ')]]
  if (max > 1)
    for (let i = 1; i < words.length; i++)
      for (const rest of breaks(words.slice(i), max - 1)) ways.push([words.slice(0, i).join(' '), ...rest])
  return ways
}

/**
 * Sets a name as large as its room allows. Every line fills the width at its
 * own size, or all lines share one size with `even`. Of all line breaks the one
 * that covers most of the room wins. Sizes are in the unit of `width` (cqw).
 */
export function fitLines(text: string, face: Face, { width, height, maxSize = Infinity, maxLines = 1, even }: Room) {
  const { leading } = faces[face]
  let best: { text: string; size: number }[] = []
  let bestArea = 0
  for (const lines of breaks(text.split(' ').filter(Boolean), maxLines)) {
    const widths = lines.map((line) => textWidth(line, face))
    let sizes = widths.map((w) => Math.min(width / w, maxSize))
    if (even) sizes = sizes.map(() => Math.min(...sizes))
    const shrink = Math.min(1, height / (sizes.reduce((sum, size) => sum + size, 0) * leading))
    sizes = sizes.map((size) => size * shrink)
    const area = sizes.reduce((sum, size, i) => sum + size * size * widths[i], 0)
    if (area > bestArea) {
      bestArea = area
      best = lines.map((line, i) => ({ text: line, size: Math.floor(sizes[i] * 100) / 100 }))
    }
  }
  return best
}
