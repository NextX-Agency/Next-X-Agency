import { describe, expect, it } from 'vitest'
import { allVisitors, last, onFirstPage, searches, visitors, weeks } from './data'

describe('the Warung Indah figures', () => {
  it('has a place for every week', () => {
    for (const search of searches) expect(search.rank).toHaveLength(weeks.length)
  })

  it('matches what the page and the June report say', () => {
    const [roti, warung, saoto] = searches
    expect([onFirstPage(0), onFirstPage(last)]).toEqual([1, 3])
    expect([visitors(roti, 0), visitors(roti, last)]).toEqual([3, 35])
    expect([visitors(warung, 0), visitors(warung, last)]).toEqual([9, 45])
    expect([allVisitors(0), allVisitors(last)]).toEqual([13, 89])
    expect([warung.rank[7], warung.rank[last]]).toEqual([4, 2])
    // The first page came within June.
    expect(saoto.rank[8]).toBeGreaterThan(10)
    expect(saoto.rank[9]).toBeLessThanOrEqual(10)
  })
})
