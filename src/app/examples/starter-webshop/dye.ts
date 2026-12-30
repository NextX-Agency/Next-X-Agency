/**
 * Dyes one garment in a photograph. All photos of this shop have the same blue
 * backdrop, so the fabric can be found by its colour; skin, hair, buckles and
 * folds stay as they were shot. That gives every product all its colours
 * without a second photo.
 */
export type Rgb = [number, number, number]
export type Cloth = {
  /** How much of this pixel is the fabric, 0 to 1. */
  is: (r: number, g: number, b: number) => number
  /** The fabric starts below this part of the picture; a face is never dyed. */
  below: number
}

const ramp = (x: number, from: number, to: number) => Math.min(1, Math.max(0, (x - from) / (to - from)))

export const cloths = {
  redLinen: { below: 0.16, is: (r, g) => ramp((r - g) / (r + 1), 0.5, 0.62) * ramp(r, 14, 30) },
  redLeather: { below: 0, is: (r, g, b) => ramp((r - g) / (r + 1), 0.08, 0.2) * ramp(r, 14, 30) * ramp(g - b, 24, 10) },
  terracotta: { below: 0, is: (r, g, b) => ramp((r - b) / (r + 1), 0.06, 0.2) },
  sage: { below: 0.26, is: (r, g, b) => ramp(r / (g + 1), 0.94, 0.86) * ramp((g - b) / (g + 1), 0.02, 0.07) * ramp(g, 12, 24) },
  olive: { below: 0.33, is: (r, g, b) => ramp(r / (g + 1), 1.08, 1.02) * ramp((g - b) / (g + 1), 0.04, 0.1) * ramp(g, 12, 24) },
  white: { below: 0.15, is: (r, g, b) => ramp(Math.abs(r - b), 46, 30) * ramp(Math.min(r, g, b), 95, 140) * ramp(b - r, 40, 26) },
} satisfies Record<string, Cloth>

export const toRgb = (hex: string): Rgb => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)) as Rgb

/** The backdrop turns transparent, so the model can stand in front of the letters. */
export function cutOut(data: Uint8ClampedArray) {
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]]
    data[i + 3] = 255 * ramp(Math.min(b - r, (b - g) * 3.2), 34, 8)
  }
}

export function dye(data: Uint8ClampedArray, width: number, cloth: Cloth, to: Rgb) {
  const height = data.length / 4 / width
  const first = Math.ceil(cloth.below * height)
  const mask = new Float32Array(width * height)
  const old: Rgb = [0, 0, 0]
  let sum = 0
  for (let p = first * width; p < mask.length; p++) {
    const i = p * 4
    const m = (mask[p] = cloth.is(data[i], data[i + 1], data[i + 2]))
    for (let c = 0; c < 3; c++) old[c] += data[i + c] * m
    sum += m
  }
  if (!sum) return
  for (let c = 0; c < 3; c++) old[c] /= sum
  const light = (r: number, g: number, b: number) => 0.3 * r + 0.59 * g + 0.11 * b
  const mean = light(...old)
  const back = [data[40], data[41], data[42]]
  const span = back.map((value, c) => old[c] - value)
  const length = span.reduce((total, value) => total + value * value, 0)

  for (let y = first; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x
      const i = p * 4
      const m = mask[p]
      if (m > 0) {
        const k = light(data[i], data[i + 1], data[i + 2]) / mean
        for (let c = 0; c < 3; c++) {
          const dyed = k < 1 ? to[c] * k : 255 - (255 - to[c]) * Math.max(0, 2 - k)
          data[i + c] += (dyed - data[i + c]) * m
        }
        continue
      }
      // Along the hem a pixel is part fabric, part backdrop: swap only the fabric's share.
      let edge = 0
      for (let dy = -2; dy <= 2; dy++) for (let nx = Math.max(0, x - 2); nx <= Math.min(width - 1, x + 2); nx++) edge = Math.max(edge, mask[(y + dy) * width + nx] ?? 0)
      if (!edge) continue
      let share = 0
      for (let c = 0; c < 3; c++) share += (data[i + c] - back[c]) * span[c]
      share = Math.min(1, Math.max(0, share / length)) * edge
      for (let c = 0; c < 3; c++) data[i + c] += (to[c] - old[c]) * share
    }
  }
}
