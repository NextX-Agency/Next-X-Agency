import { describe, expect, it } from 'vitest'
import { addUp, countable, exampleLists, maxCount, nexaQuestion, pick, priceGroups, receiptMessage, samePicks, totals } from './price-builder'
import { findService, formatPrice } from './services'

/** Expected amounts come from the price list too, so a price change never breaks this test. */
const amount = (id: string) => {
  const { price } = findService(id)!
  if ('label' in price) throw new Error(`${id} has no amount`)
  return price.amount
}

describe('price builder', () => {
  it('offers only services that exist, each once', () => {
    const ids = priceGroups.flatMap((group) => group.ids)
    expect(ids.filter((id) => findService(id)?.id !== id)).toEqual([])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('keeps one-time and monthly totals apart', () => {
    const receipt = addUp({ logo: 1, 'subscription-starter': 1, 'hosting-basic': 1 })
    expect(receipt.oneTime).toEqual({ amount: amount('logo'), from: false })
    expect(receipt.monthly).toEqual({ amount: amount('subscription-starter') + amount('hosting-basic'), from: false, unit: 'per month' })
    expect(totals(receipt)).toHaveLength(2)
  })

  it('says "from" as soon as one line is a starting price, per total', () => {
    const receipt = addUp({ logo: 1, 'one-page': 1, 'hosting-basic': 1 })
    expect(receipt.oneTime?.from).toBe(true)
    expect(receipt.monthly?.from).toBe(false)
  })

  it('multiplies posts and shows how', () => {
    const { lines, oneTime } = addUp({ [countable]: 3 })
    expect(oneTime?.amount).toBe(amount(countable) * 3)
    expect(lines[0].detail).toBe(`3 × ${formatPrice(findService(countable)!.price)}`)
  })

  it('names work on request without an amount', () => {
    const receipt = addUp({ campaign: 1 })
    expect(receipt.oneTime).toBeUndefined()
    expect(receipt.monthly).toBeUndefined()
    expect(receipt.quoted).toEqual(['Campaign'])
    expect(totals(receipt)).toEqual(['On request'])
  })

  it('counts the rush surcharge on one-time work only', () => {
    const label = formatPrice(findService('rush')!.price)
    const share = parseInt(label.slice(1)) / 100
    expect(share).toBeGreaterThan(0)

    const receipt = addUp({ logo: 1, 'hosting-basic': 1, rush: 1 })
    expect(receipt.oneTime?.amount).toBeCloseTo(amount('logo') * (1 + share), 2)
    expect(receipt.monthly?.amount).toBe(amount('hosting-basic'))
    expect(receipt.lines.at(-1)).toMatchObject({ id: 'rush', detail: label })

    expect(addUp({ campaign: 1, rush: 1 }).lines.at(-1)?.price).toEqual({ label })
    expect(addUp({ rush: 1 }).lines).toEqual([])
  })

  it('allows one website at a time and clears it', () => {
    const [first, second] = priceGroups.find((group) => group.single)!.ids
    const picks = pick(pick({ logo: 1 }, first, 1), second, 1)
    expect(picks).toEqual({ logo: 1, [second]: 1 })
    expect(pick(picks, first, 0)).toEqual({ logo: 1 })
  })

  it('adds twelve months to the one-time work', () => {
    const receipt = addUp({ 'one-page': 1, 'hosting-basic': 1 })
    expect(receipt.firstYear).toEqual({ amount: amount('one-page') + amount('hosting-basic') * 12, from: true })
    expect(receiptMessage(receipt)).toContain('First 12 months: ')
    expect(addUp({ logo: 1 }).firstYear).toBeUndefined()
  })

  it('asks Nexa about everything on the list within her 600 characters', () => {
    const all = priceGroups.flatMap(({ ids }) => ids).reduce((list, id) => pick(list, id, id === countable ? maxCount : 1), {})
    const question = nexaQuestion(addUp(all))
    expect(question).toContain('Logo design')
    expect(question.length).toBeLessThanOrEqual(600)
    expect(nexaQuestion(addUp({}))).toContain('help me choose')
  })

  it('has example lists that somebody could have picked by hand', () => {
    for (const { picks } of exampleLists) {
      const byHand = Object.entries(picks).reduce((list, [id, count]) => pick(list, id, count), {})
      expect(samePicks(byHand, picks)).toBe(true)
      expect(addUp(picks).lines).toHaveLength(Object.keys(picks).length)
    }
  })

  it('writes a readable message', () => {
    const message = receiptMessage(addUp({ [countable]: 2, 'hosting-basic': 1, campaign: 1 }))
    expect(message).toContain(`- Social media ad (2 × ${formatPrice(findService(countable)!.price)}): ${formatPrice({ amount: amount(countable) * 2, from: false })}`)
    expect(message).toContain('One-time total: ')
    expect(message).toContain('Monthly total: ')
    expect(message).toContain('Quoted separately: Campaign')
    expect(message).not.toMatch(/undefined|false|NaN/)
  })
})
