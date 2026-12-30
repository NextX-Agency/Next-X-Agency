import { describe, expect, it } from 'vitest'
import { fewestTaps, open, tap, type Tap } from './shop'

const fill = (field: string): Tap => ({ do: 'fill', field })
const oldForm = [fill('address'), fill('email'), fill('password'), { do: 'next' } as Tap]
/** Straight to a colour that is in stock. */
const knownWay: Tap[] = [
  { do: 'colour', colour: 'Black' }, { do: 'close' }, { do: 'add' }, { do: 'register' },
  ...oldForm, { do: 'close' }, ...oldForm, { do: 'order' },
]

describe('the ShopPlaza phone', () => {
  it('lets a first visitor feel all five reasons', () => {
    const route: Tap[] = [{ do: 'add' }, { do: 'close' }, ...knownWay]
    const end = route.reduce(tap, open('today'))
    expect(end.screen).toBe('done')
    expect(end.felt).toHaveLength(5)
  })

  it('takes the promised number of taps if you know the way', () => {
    expect(knownWay.reduce(tap, open('today'))).toMatchObject({ screen: 'done', taps: fewestTaps.today })
  })

  it('sells the same headphones in the repaired shop without one of them', () => {
    const end = ([{ do: 'add' }, fill('address'), fill('email'), { do: 'order' }] as Tap[]).reduce(tap, open('repaired'))
    expect(end).toMatchObject({ screen: 'done', felt: [], taps: fewestTaps.repaired })
  })

  it('does not take an order without an address', () => {
    expect(([{ do: 'add' }, { do: 'order' }] as Tap[]).reduce(tap, open('repaired'))).toMatchObject({ screen: 'checkout', notice: 'empty' })
  })
})
