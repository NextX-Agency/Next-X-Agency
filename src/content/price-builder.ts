import { findService, formatPrice, type Price } from './services'

type Amount = Extract<Price, { amount: number }>

/** Service id to quantity. Nothing picked is an empty object. */
export type Picks = Record<string, number>

export type PriceGroup = {
  title: string
  ids: string[]
  /** The items exclude each other: one website is enough. */
  single?: { none: string; hint: string }
}

/** The short selection from the price list. Names and prices stay in services.ts. */
export const priceGroups: PriceGroup[] = [
  { title: 'Design', ids: ['logo', 'social-post', 'flyer', 'monthly-design'] },
  { title: 'Marketing', ids: ['social-media-management', 'campaign', 'content-creation'] },
  {
    title: 'Website',
    ids: ['one-page', 'service-website', 'starter-webshop', 'subscription-starter'],
    single: { none: 'No website', hint: 'Pick one. Domain and hosting are separate.' },
  },
  { title: 'Extras', ids: ['hosting-basic', 'seo-setup', 'rush'] },
]

/** Sold per piece, so the visitor says how many. */
export const countable = 'social-post'
export const maxCount = 20

/** Lists to start from, for somebody who does not know what to tick. They are examples, not packages. */
export const exampleLists: { title: string; picks: Picks }[] = [
  { title: 'Opening a business', picks: { logo: 1, 'one-page': 1, 'hosting-basic': 1 } },
  { title: 'Selling online', picks: { logo: 1, [countable]: 4, 'starter-webshop': 1, 'hosting-basic': 1 } },
  { title: 'Posting every week', picks: { logo: 1, 'monthly-design': 1 } },
  { title: 'A website paid per month', picks: { 'subscription-starter': 1, 'hosting-basic': 1 } },
]

export const samePicks = (a: Picks, b: Picks) => {
  const ids = Object.keys(a)
  return ids.length === Object.keys(b).length && ids.every((id) => a[id] === b[id])
}

/** Quantity 0 takes the item off the list; in a single-choice group it clears the group. */
export function pick(picks: Picks, id: string, quantity: number): Picks {
  const next = { ...picks }
  const group = priceGroups.find((item) => item.ids.includes(id))
  for (const other of group?.single ? group.ids : [id]) delete next[other]
  if (quantity > 0) next[id] = quantity
  return next
}

export type ReceiptLine = { id: string; name: string; detail?: string; price: Price }

const cents = (amount: number) => Math.round(amount * 100) / 100

/** One starting price makes the whole total a starting price. */
function sum(prices: Amount[]): Amount | undefined {
  if (!prices.length) return undefined
  return { amount: cents(prices.reduce((total, price) => total + price.amount, 0)), from: prices.some((price) => price.from) }
}

export function addUp(picks: Picks) {
  const lines: ReceiptLine[] = priceGroups
    .flatMap((group) => group.ids)
    .filter((id) => id !== 'rush' && picks[id])
    .map((id) => {
      const { name, price } = findService(id)!
      if ('label' in price) return { id, name, price }
      const quantity = picks[id]
      return {
        id,
        name,
        detail: quantity > 1 ? `${quantity} × ${formatPrice(price)}` : undefined,
        price: { amount: cents(price.amount * quantity), from: price.from, unit: price.unit === 'per month' ? price.unit : undefined },
      }
    })

  const quoted = lines.filter((line) => 'label' in line.price).map((line) => line.name)
  const amounts = lines.flatMap(({ price }) => ('amount' in price ? [price] : []))
  const oneTime = amounts.filter((price) => !price.unit)
  const monthly = sum(amounts.filter((price) => price.unit))

  // The surcharge is a label in the price list, "+40% on the price". It counts on one-time work; without any, only the label prints.
  if (picks.rush && lines.length) {
    const { name, price } = findService('rush')!
    const label = formatPrice(price)
    const share = Number(/\+(\d+)%/.exec(label)?.[1]) / 100
    const base = sum(oneTime)
    if (base && share) {
      const surcharge = { amount: cents(base.amount * share), from: base.from }
      oneTime.push(surcharge)
      lines.push({ id: 'rush', name, detail: label, price: surcharge })
    } else {
      lines.push({ id: 'rush', name, price })
    }
  }

  const once = sum(oneTime)
  return {
    lines,
    oneTime: once,
    monthly: monthly && { ...monthly, unit: 'per month' as const },
    /** What twelve months cost together with the one-time work. Nothing per month, nothing to add. */
    firstYear: monthly && { amount: cents((once?.amount ?? 0) + monthly.amount * 12), from: monthly.from || Boolean(once?.from) },
    quoted,
  }
}

export type Receipt = ReturnType<typeof addUp>

/** The totals as separate phrases: one-time and monthly are never added together. */
export function totals({ lines, oneTime, monthly }: Receipt) {
  if (!lines.length) return ['Nothing picked yet']
  const parts = [oneTime && `${formatPrice(oneTime)} one-time`, monthly && formatPrice(monthly)].filter((part) => part !== undefined)
  return parts.length ? parts : ['On request']
}

export function receiptMessage(receipt: Receipt) {
  const { lines, oneTime, monthly, firstYear, quoted } = receipt
  return [
    'Hi NextX! I added this up on your website:',
    '',
    ...lines.map(({ name, detail, price }) => `- ${name}${detail ? ` (${detail})` : ''}: ${formatPrice(price)}`),
    '',
    oneTime && `One-time total: ${formatPrice(oneTime)}`,
    monthly && `Monthly total: ${formatPrice(monthly)}`,
    firstYear && `First 12 months: ${formatPrice(firstYear)}`,
    quoted.length > 0 && `Quoted separately: ${quoted.join(', ')}`,
    '',
    'Can you confirm the final price?',
  ].filter((line) => typeof line === 'string').join('\n')
}

/** What we ask Nexa, our assistant, about the list. She takes 600 characters at most. */
export const nexaQuestion = ({ lines }: Receipt) =>
  lines.length
    ? `I picked this from your price list: ${lines.map(({ name, detail }) => (detail ? `${name} (${detail})` : name)).join(', ')}. Is anything missing, or is there something I do not need?`
    : 'I do not know what to pick from your price list. Can you help me choose?'
