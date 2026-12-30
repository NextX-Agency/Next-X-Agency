export type Product = {
  id: string; name: string; kind: string; price: number; was?: number; stock: number; image: string
  /** Numbers can be compared; their unit is in `measures`. */
  specs: [string, string | number][]
  /** Other words people type for it. */
  also?: string
}

export const products: Product[] = [
  { id: 'norda-anc', name: 'Norda headphones', kind: 'Audio', price: 4890, was: 5600, stock: 12, image: '/demo-assets/tech-headphones.jpg', also: 'headset', specs: [['Type', 'Over-ear, noise cancelling'], ['Battery', 32], ['Weight', 254], ['Charging', 'USB-C'], ['Rain and sweat', 'Keep it dry']] },
  { id: 'vector-34', name: 'Vector 34 monitor', kind: 'Screens', price: 18900, stock: 2, image: '/demo-assets/tech-ultrawide.webp', also: 'display computer', specs: [['Screen', 34], ['Resolution', '3440 × 1440, curved'], ['Input', 'USB-C, HDMI'], ['Stand', 'Height adjustable']] },
  { id: 'pocket-buds', name: 'Pocket earbuds', kind: 'Audio', price: 1650, was: 1950, stock: 31, image: '/demo-assets/tech-earbuds.webp', also: 'earphones headphones', specs: [['Type', 'In-ear, with a case'], ['Battery', 24], ['Weight', 46], ['Charging', 'USB-C'], ['Rain and sweat', 'Splashproof']] },
  { id: 'orion-14', name: 'Orion 14 laptop', kind: 'Laptops', price: 24990, stock: 4, image: '/demo-assets/tech-orion.jpg', also: 'computer notebook', specs: [['Screen', 14], ['Memory', 16], ['Storage', 512], ['Battery', 11], ['Weight', 1300]] },
  { id: 'orion-air', name: 'Orion Air laptop', kind: 'Laptops', price: 19750, stock: 6, image: '/demo-assets/tech-slim-laptop.webp', also: 'computer notebook', specs: [['Screen', 13], ['Memory', 8], ['Storage', 256], ['Battery', 15], ['Weight', 1100]] },
  { id: 'boom-mini', name: 'Boom Mini speaker', kind: 'Audio', price: 1290, was: 1490, stock: 18, image: '/demo-assets/tech-speaker.webp', also: 'bluetooth box', specs: [['Type', 'Speaker, fits a cup holder'], ['Battery', 14], ['Weight', 310], ['Charging', 'USB-C'], ['Rain and sweat', 'Waterproof, also in the pool']] },
  { id: 'aeropad-11', name: 'AeroPad 11 tablet', kind: 'Tablets', price: 12450, stock: 5, image: '/demo-assets/tech-aeropad.jpg', specs: [['Screen', 11], ['Storage', 128], ['Battery', 10], ['Connection', 'Wi-Fi'], ['Pen', 'Included']] },
  { id: 'drift-mouse', name: 'Drift gaming mouse', kind: 'Gaming', price: 1480, stock: 9, image: '/demo-assets/tech-mouse.webp', specs: [['Connection', 'Wireless'], ['Battery', 60], ['Weight', 72], ['Buttons', '6, two for your thumb']] },
  { id: 'orion-14-pro', name: 'Orion 14 Pro laptop', kind: 'Laptops', price: 31900, stock: 0, image: '/demo-assets/tech-orion.jpg', also: 'computer notebook', specs: [['Screen', 14], ['Memory', 32], ['Storage', 1024], ['Battery', 12], ['Weight', 1350]] },
  { id: 'reserve-20', name: 'Reserve power bank', kind: 'Accessories', price: 890, was: 1100, stock: 40, image: '/demo-assets/tech-powerbank.webp', also: 'powerbank charger battery', specs: [['Capacity', '20,000 mAh, about four phones'], ['Ports', 'USB-C and USB-A'], ['Weight', 340], ['Cable', 'Included']] },
  { id: 'pulse-pad', name: 'Pulse controller', kind: 'Gaming', price: 2750, stock: 8, image: '/demo-assets/tech-gamepad.webp', also: 'gamepad joystick', specs: [['Connection', 'Wireless, or USB-C'], ['Battery', 30], ['Weight', 280], ['Works with', 'PC and console']] },
  { id: 'core-keys', name: 'Core keyboard', kind: 'Accessories', price: 1950, stock: 23, image: '/demo-assets/tech-keyboard.jpg', specs: [['Layout', 'US, full size'], ['Connection', 'Bluetooth, USB-C'], ['Weight', 390], ['Works with', 'Windows and macOS']] },
]
export const kinds = ['Laptops', 'Tablets', 'Screens', 'Audio', 'Gaming', 'Accessories']
export const findProduct = (id: string) => products.find((item) => item.id === id)!
export const topPrice = 32000
export const srd = (amount: number) => amount.toLocaleString('en-US')

const heavy = (grams: number) => (grams < 1000 ? `${grams} g` : `${grams / 1000} kg`)
const measures: Record<string, { show: (n: number) => string; gain: (n: number) => string; less?: true }> = {
  Screen: { show: (n) => `${n} inch`, gain: (n) => `a screen ${n} inch larger` },
  Memory: { show: (n) => `${n} GB`, gain: (n) => `${n} GB more memory` },
  Storage: { show: (n) => (n < 1000 ? `${n} GB` : `${n / 1024} TB`), gain: (n) => `${n} GB more storage` },
  Battery: { show: (n) => `${n} hours`, gain: (n) => `${n} ${n === 1 ? 'hour' : 'hours'} more on a charge` },
  Weight: { show: heavy, gain: (n) => `${heavy(n)} less to carry`, less: true },
}
export const showSpec = ([label, value]: Product['specs'][number]) => (typeof value === 'number' ? measures[label].show(value) : value)

/** One row per spec that at least two of the products have; `best` is the index that wins, if there is one. */
export function compareRows(items: Product[]) {
  const labels = [...new Set(items.flatMap((item) => item.specs.map(([label]) => label)))]
  return labels.map((label) => {
    const cells = items.map((item) => item.specs.find(([name]) => name === label))
    const numbers = cells.map((cell) => (typeof cell?.[1] === 'number' ? cell[1] : undefined))
    const known = numbers.filter((value) => value !== undefined)
    const top = known.length > 1 ? (measures[label].less ? Math.min(...known) : Math.max(...known)) : undefined
    const best = known.filter((value) => value === top).length === 1 ? numbers.indexOf(top) : -1
    return { label, best, cells: cells.map((cell, i) => ({ text: cell ? showSpec(cell) : 'Does not apply', share: known.length > 1 && numbers[i] !== undefined ? numbers[i] / Math.max(...known) : 0 })) }
  })
}

/** What the dearer one gives for the difference in price, and what the cheaper one does better. */
export function difference(a: Product, b: Product) {
  const [cheap, dear] = a.price <= b.price ? [a, b] : [b, a]
  const wins = (one: Product, other: Product) => one.specs.flatMap(([label, value]) => {
    const theirs = other.specs.find(([name]) => name === label)?.[1]
    if (typeof value !== 'number' || typeof theirs !== 'number') return []
    const gain = measures[label].less ? theirs - value : value - theirs
    return gain > 0 ? [measures[label].gain(gain)] : []
  })
  return { cheap, dear, extra: dear.price - cheap.price, buys: wins(dear, cheap), keeps: wins(cheap, dear) }
}
export const listed = (items: string[]) => items.join(', ').replace(/, ([^,]*)$/, ' and $1')

const words = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map((word) => word.replace(/(?<=.{2})s$/, ''))
/** Every word counts on its own, so "usb c", "speakers" and "orion laptop 16" all find something. */
export function matches(item: Product, search: string) {
  const known = words([item.name, item.kind, item.also, ...item.specs.flatMap((spec) => [spec[0], showSpec(spec)])].join(' '))
  return words(search).every((word) => known.some((other) => other.startsWith(word)))
}
