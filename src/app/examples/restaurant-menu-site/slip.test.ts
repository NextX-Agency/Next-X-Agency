import { describe, expect, it } from 'vitest'
import { change, countOf, openStatus, tableTimes, totalOf } from './slip'

const at = (iso: string) => Date.parse(`${iso}Z`) / 60_000

describe('Warung Indah', () => {
  it('adds up the slip and drops a dish at zero', () => {
    const order = change(change(change({}, 'Saoto', 1), 'Saoto', 1), 'Dawet', 1)
    expect([countOf(order), totalOf(order)]).toEqual([3, 295])
    expect(change(order, 'Dawet', -1)).toEqual({ Saoto: 2 })
  })
  it('knows when the kitchen is open', () => {
    expect(openStatus(at('2027-01-08T22:59')).text).toBe('Open now, until 23:00')
    expect(openStatus(at('2027-01-10T23:00')).text).toBe('Closed now, opens Tuesday at 11:00')
    expect(openStatus(at('2027-01-10T09:00')).text).toBe('Opens today at 16:00')
  })
  it('only offers tables while the kitchen cooks', () => {
    expect(tableTimes('Sunday')).toEqual(['16:00', '17:00', '18:00', '19:00', '20:00'])
    expect(tableTimes('Monday')).toEqual([])
  })
})
