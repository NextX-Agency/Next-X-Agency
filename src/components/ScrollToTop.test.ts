import { describe, expect, it } from 'vitest'
import { showToTop } from './ScrollToTop'

describe('showToTop', () => {
  it('follows only the depth on larger screens', () => {
    expect(showToTop(2000, 1000, 800, false)).toBe(true)
    expect(showToTop(100, 1000, 800, false)).toBe(false)
  })

  it('shows on phones only on the way back up, well into the page', () => {
    expect(showToTop(2000, 1000, 800, true)).toBe(false)
    expect(showToTop(1900, 2000, 800, true)).toBe(true)
    expect(showToTop(1997, 2000, 800, true)).toBeUndefined()
    expect(showToTop(300, 2000, 800, true)).toBe(false)
  })
})
