import { describe, expect, it } from 'vitest'
import { products } from './products'
import { advise, hemAt } from './size'

const dress = { sizes: ['S', 'M', 'L', 'XL'] }

describe('size advice', () => {
  it('moves one size for the fit', () => {
    expect([-1, 0, 1].map((step) => advise(dress, 'M', step).size)).toEqual(['S', 'M', 'L'])
  })
  it('never goes under the smallest or over the largest', () => {
    expect(advise(dress, 'S', -1).size).toBe('S')
    expect(advise(dress, 'XL', 1).size).toBeUndefined()
    expect(advise({ sizes: ['S', 'M', 'L'] }, 'XL', 0)).toEqual({ why: expect.stringContaining('up to L') })
  })
  it('does not put a sold out size in the bag', () => {
    expect(advise({ ...dress, soldOut: ['M'] }, 'M', 0)).toEqual({ why: expect.stringContaining('sold out') })
  })
  it('ends higher on somebody taller', () => {
    const { length } = products.find(({ id }) => id === 'linen-dress')!
    expect([145, 170, 195].map((height) => hemAt(length!, height))).toEqual(['just above your ankle', 'halfway down your calf', 'just under your knee'])
    expect(hemAt({ from: 'waist', cm: 100 }, 150)).toContain('floor')
  })
})
