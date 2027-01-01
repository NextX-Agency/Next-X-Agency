/** Corners in pixels, as [x, y]. */
export type Outline = number[][]
export type Wall = { amount: Float32Array; shade: Float32Array }

const linear = Float32Array.from({ length: 256 }, (_, value) => {
  const part = value / 255
  return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
})
const screen = (light: number) => 255 * (light <= 0.0031308 ? light * 12.92 : 1.055 * light ** (1 / 2.4) - 0.055)
/** Between 0 and 1, without a hard edge. */
const ease = (value: number, from: number, to: number) => {
  const part = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return part * part * (3 - 2 * part)
}
/** Lightness and the two colour axes of OKLab, where equal distances look equally different. */
function oklab(red: number, green: number, blue: number) {
  const r = linear[red], g = linear[green], b = linear[blue]
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0715 * b)
  const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b)
  const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b)
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]
}

/**
 * Finds the painted surface inside the outlines: what has the colour of the wall counts, so leaves and dark shutters in front of
 * it stay as they are. `area` is a picture of the outlines, white where the wall is. Nothing when there is too little wall.
 */
export function readWall(pixels: Uint8ClampedArray, area: Uint8ClampedArray): Wall | undefined {
  const sample: number[][] = []
  for (let i = 0; i < pixels.length; i += 16) if (area[i] > 127) sample.push(oklab(pixels[i], pixels[i + 1], pixels[i + 2]))
  if (sample.length < pixels.length / 1600) return
  const at = (axis: number, part: number) => sample.map((one) => one[axis]).sort((a, b) => a - b)[Math.floor(sample.length * part)]
  const lit = at(0, 0.8), a = at(1, 0.5), b = at(2, 0.5)
  const amount = new Float32Array(pixels.length / 4)
  const shade = new Float32Array(pixels.length / 4)
  for (let i = 0; i < amount.length; i++) {
    const from = i * 4
    if (!area[from]) continue
    const [l, x, y] = oklab(pixels[from], pixels[from + 1], pixels[from + 2])
    amount[i] = (area[from] / 255) * (1 - ease(Math.hypot(x - a, y - b), 0.045, 0.08)) * ease(l, lit * 0.42, lit * 0.56)
    shade[i] = (l / lit) ** 3
  }
  return { amount, shade }
}

/** The photo with the wall in another colour (#rrggbb), with the light and shadow that were on it. */
export function paint(pixels: Uint8ClampedArray, { amount, shade }: Wall, colour: string) {
  const painted = new Uint8ClampedArray(pixels)
  const tone = [1, 3, 5].map((start) => linear[parseInt(colour.slice(start, start + 2), 16)])
  for (let i = 0; i < amount.length; i++)
    if (amount[i]) for (let c = 0; c < 3; c++) painted[i * 4 + c] = pixels[i * 4 + c] * (1 - amount[i]) + screen(Math.min(1, tone[c] * shade[i])) * amount[i]
  return painted
}
