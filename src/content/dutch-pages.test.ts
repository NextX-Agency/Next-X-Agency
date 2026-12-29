import { describe, expect, it } from 'vitest'
import { disciplines } from './disciplines'
import { dutchHome, dutchPages } from './dutch-pages'
import { findProject } from './projects'
import { findService, formatAmount } from './services'

describe('Dutch pages', () => {
  it('point only at services and projects that exist', () => {
    for (const page of dutchPages) {
      expect(findService(page.contact) ?? disciplines.find((item) => item.id === page.contact), page.contact).toBeDefined()
      for (const offer of page.offers) expect(findService(offer.service), offer.service).toBeDefined()
      for (const slug of page.projects) expect(findProject(slug), slug).toBeDefined()
    }
  })

  it('fit in a search result', () => {
    for (const { title, description } of [dutchHome, ...dutchPages]) {
      expect(`${title} — NextX Agency`.length, title).toBeLessThanOrEqual(60)
      expect(description.length, title).toBeLessThanOrEqual(160)
    }
  })

  it('repeat only amounts from the price list', () => {
    const amount = (id: string) => {
      const price = findService(id)!.price
      return 'amount' in price ? `$${formatAmount(price.amount)}` : ''
    }
    const text = JSON.stringify([dutchHome, dutchPages])
    const known = ['one-page', 'service-website', 'subscription-landing-page', 'starter-webshop', 'hosting-basic', 'extra-language', 'extra-revision', 'social-post', 'monthly-design', 'sla-silver'].map(amount)
    // From the running text of the price list: domain fee, story format, product over 100, hourly rate.
    const terms = ['$10', '$1.50', '$5', '$45']
    for (const found of text.match(/\$\d+(?:[.,]\d+)*/g) ?? []) expect([...known, ...terms]).toContain(found)
  })
})
