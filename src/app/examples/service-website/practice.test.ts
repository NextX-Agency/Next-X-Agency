import { describe, expect, it } from 'vitest'
import { complaints, findTreatment, freeSlots, toothName, treatments } from './practice'

describe('DentaCare planning', () => {
  it('only offers working days after today, with somebody who does the treatment', () => {
    // A Friday: the next free day is Monday.
    const slots = freeSlots(new Date(2027, 0, 1), 'Root canal')
    expect(slots[0].id).toBe('Mon 4 Jan, 10:30')
    expect(slots).toHaveLength(5)
    expect(new Set(slots.map((slot) => slot.who))).toEqual(new Set(['ramdin']))
  })
  it('skips public holidays', () => {
    expect(freeSlots(new Date(2026, 11, 31))[0].date).toBe('4 Jan')
  })
  it('has a free time for every treatment and a treatment for every complaint', () => {
    for (const item of treatments) expect(freeSlots(new Date(2027, 0, 1), item.name).length).toBeGreaterThan(2)
    for (const item of complaints) expect(findTreatment(item.plan)).toBeTruthy()
  })
  it('names teeth as you see them in the mirror', () => {
    expect(toothName(26)).toBe('big molar, top left')
    expect(toothName(41)).toBe('front tooth, bottom right')
  })
})
