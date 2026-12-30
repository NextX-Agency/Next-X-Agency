import { describe, expect, it } from 'vitest'
import { cloths, cutOut, dye, toRgb } from './dye'

const backdrop = [160, 191, 210, 255]
const dress = [170, 35, 35, 255]
const skin = [190, 140, 110, 255]
/** Five rows of twelve: backdrop, then in the last row dress and skin. */
const photo = () => new Uint8ClampedArray([...Array.from({ length: 48 }, () => backdrop), dress, dress, dress, dress, ...Array.from({ length: 4 }, () => backdrop), skin, skin, skin, skin].flat())
const pixel = (data: Uint8ClampedArray, at: number) => [...data.slice(at * 4, at * 4 + 3)]

describe('dye', () => {
  it('colours the fabric and leaves skin and backdrop alone', () => {
    const data = photo()
    dye(data, 12, cloths.redLinen, toRgb('#1f6f4a'))
    expect(pixel(data, 48)).toEqual([31, 111, 74])
    expect(pixel(data, 59)).toEqual(skin.slice(0, 3))
    expect(pixel(data, 0)).toEqual(backdrop.slice(0, 3))
  })
  it('cuts the backdrop away', () => {
    const data = photo()
    cutOut(data)
    expect([data[3], data[48 * 4 + 3], data[59 * 4 + 3]]).toEqual([0, 255, 255])
  })
})
