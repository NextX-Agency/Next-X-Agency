import { describe, expect, it } from 'vitest'
import { paint, readWall } from './paint'

/** 40 by 40: a white wall with a shadow on the lower half, a green leaf and a dark shutter in front of it. */
const picture = (colourOf: (x: number, y: number) => number[]) =>
  new Uint8ClampedArray(Array.from({ length: 1600 }, (_, i) => [...colourOf(i % 40, Math.floor(i / 40)), 255]).flat())
const leaf = [70, 130, 40], shutter = [20, 50, 35]
const photo = picture((x, y) => (x < 4 ? leaf : x < 8 ? shutter : y < 20 ? [240, 238, 232] : [170, 168, 163]))
const everywhere = new Uint8ClampedArray(6400).fill(255)
const at = (pixels: Uint8ClampedArray, x: number, y: number) => [...pixels.slice((y * 40 + x) * 4, (y * 40 + x) * 4 + 3)]

describe('painting a wall', () => {
  it('paints the wall, keeps its shadow, and leaves what stands in front', () => {
    const painted = paint(photo, readWall(photo, everywhere)!, '#9cc3cf')
    const [light, dark] = [at(painted, 20, 5), at(painted, 20, 35)]
    expect(light[2]).toBeGreaterThan(light[0] + 30)
    expect(dark[2]).toBeGreaterThan(dark[0] + 15)
    expect(dark[2]).toBeLessThan(light[2] - 30)
    expect(at(painted, 1, 5)).toEqual(leaf)
    expect(at(painted, 6, 5)).toEqual(shutter)
  })
  it('paints nothing outside the outlines, and says so when there is no wall', () => {
    const left = picture((x) => (x < 20 ? [255, 255, 255] : [0, 0, 0]))
    expect(at(paint(photo, readWall(photo, left)!, '#2f6249'), 30, 5)).toEqual(at(photo, 30, 5))
    expect(readWall(photo, new Uint8ClampedArray(6400))).toBeUndefined()
  })
})
