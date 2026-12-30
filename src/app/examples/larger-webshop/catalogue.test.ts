import { describe, expect, it } from 'vitest'
import { compareRows, difference, findProduct, matches, products } from './catalogue'

const found = (search: string) => products.filter((item) => matches(item, search)).map((item) => item.id)

describe('TechMart catalogue', () => {
  it('finds products by loose words', () => {
    expect(found('usb c')).toContain('norda-anc')
    expect(found('USB-C')).toEqual(found('usb c'))
    expect(found('speakers')).toEqual(['boom-mini'])
    expect(found('monitors')).toEqual(['vector-34'])
    expect(found('Orion laptop 16')).toEqual(['orion-14'])
    expect(found('fridge')).toEqual([])
    expect(found('  ')).toHaveLength(products.length)
  })
  it('says what the price difference buys', () => {
    const result = difference(findProduct('orion-14'), findProduct('orion-air'))
    expect(result).toMatchObject({ extra: 5240, buys: ['a screen 1 inch larger', '8 GB more memory', '256 GB more storage'], keeps: ['4 hours more on a charge', '200 g less to carry'] })
  })
  it('marks one winner per row, and none on a tie', () => {
    const rows = compareRows([findProduct('orion-14'), findProduct('orion-14-pro')])
    expect(rows.find((row) => row.label === 'Screen')?.best).toBe(-1)
    expect(rows.find((row) => row.label === 'Weight')?.best).toBe(0)
    expect(rows.find((row) => row.label === 'Memory')?.best).toBe(1)
  })
})
