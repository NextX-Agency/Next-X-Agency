import { cloths, type Cloth } from './dye'

/** `ink` is the colour the shop writes in while this one is chosen: dark enough to read. */
export type Colour = { name: string; hex: string; ink: string }
export type Product = {
  id: string; name: string; kind: string; price: number; image: string
  sizes: string[]; soldOut?: string[]
  /** The first colour is the one in the photo. */
  colours: Colour[]; cloth: Cloth
  note: string; fabric: string; goesWith: string[]
  /** How far it hangs, for the advice on where the hem ends. */
  length?: { from: 'shoulder' | 'waist'; cm: number }
}

const fayaLobi = { name: 'Faya lobi red', hex: '#b9262b', ink: '#c9240c' }
const markusa = { name: 'Markusa purple', hex: '#5b2a86', ink: '#5b2a86' }
const kousenband = { name: 'Kousenband green', hex: '#1f6f4a', ink: '#17603e' }
const mope = { name: 'Mope yellow', hex: '#e0a02b', ink: '#7a4300' }
const brick = { name: 'Brick', hex: '#b8502e', ink: '#a53b1a' }

export const products: Product[] = [
  { id: 'linen-dress', name: 'Linen dress', kind: 'Dresses', price: 985, sizes: ['S', 'M', 'L', 'XL'], image: '/demo-assets/bloom-red-dress.webp', colours: [fayaLobi, markusa, kousenband, mope], cloth: cloths.redLinen, note: 'Wide cut with pockets, so the wind gets through and your phone stays with you.', fabric: 'Linen. Wash at 30, dry in the shade.', goesWith: ['top-handle-bag', 'linen-overshirt'], length: { from: 'shoulder', cm: 112 } },
  { id: 'linen-overshirt', name: 'Linen overshirt', kind: 'Tops and trousers', price: 720, sizes: ['S', 'M', 'L'], image: '/demo-assets/bloom-overshirt.webp', colours: [{ name: 'Sage', hex: '#6f9a78', ink: '#2f6144' }, brick, { name: 'Blauwgrond blue', hex: '#274b7a', ink: '#274b7a' }], cloth: cloths.sage, note: 'For offices where the airco is always too cold.', fabric: 'Linen. Softer after every wash.', goesWith: ['wide-trousers', 'linen-scarf'] },
  { id: 'wide-trousers', name: 'Wide trousers', kind: 'Tops and trousers', price: 640, sizes: ['S', 'M', 'L', 'XL'], soldOut: ['S'], image: '/demo-assets/bloom-trousers.webp', colours: [{ name: 'Olive', hex: '#59643f', ink: '#46512c' }, brick, { name: 'Savanna sand', hex: '#d9c9a8', ink: '#6b5426' }, { name: 'Midnight', hex: '#2a3350', ink: '#2a3350' }], cloth: cloths.olive, note: 'Elastic at the back, pockets that hold a phone.', fabric: 'Linen and cotton. Wash at 30.', goesWith: ['linen-overshirt', 'top-handle-bag'], length: { from: 'waist', cm: 100 } },
  { id: 'top-handle-bag', name: 'Top-handle bag', kind: 'Extras', price: 1450, sizes: ['One size'], image: '/demo-assets/bloom-bag.webp', colours: [fayaLobi, kousenband, { name: 'Black coffee', hex: '#33262b', ink: '#33262b' }, { name: 'Cognac', hex: '#c98a3a', ink: '#7a4300' }], cloth: cloths.redLeather, note: 'Fits a wallet, keys, phone and a small umbrella.', fabric: 'Leather, with a removable strap.', goesWith: ['linen-dress', 'eyelet-dress'] },
  { id: 'eyelet-dress', name: 'Eyelet dress', kind: 'Dresses', price: 890, sizes: ['S', 'M', 'L'], soldOut: ['L'], image: '/demo-assets/bloom-white-dress.webp', colours: [{ name: 'White', hex: '#f6f6f8', ink: '#c9240c' }, { name: 'Shell pink', hex: '#f0b7a8', ink: '#a53b1a' }, { name: 'Butter', hex: '#f2cf6b', ink: '#7a4300' }], cloth: cloths.white, note: 'Lined, so it does not show through.', fabric: 'Cotton. Iron on the inside.', goesWith: ['linen-scarf', 'top-handle-bag'], length: { from: 'shoulder', cm: 115 } },
  { id: 'linen-scarf', name: 'Linen scarf', kind: 'Extras', price: 210, sizes: ['One size'], image: '/demo-assets/bloom-scarf-terracotta.webp', colours: [{ name: 'Terracotta', hex: '#c25b38', ink: '#a53b1a' }, kousenband, mope, markusa], cloth: cloths.terracotta, note: 'Hair, shoulders or around your bag.', fabric: 'Linen, 90 by 180 cm.', goesWith: ['eyelet-dress', 'linen-overshirt'] },
]
export const findProduct = (id: string) => products.find((item) => item.id === id)!

export type Line = { id: string; colour: string; size: string; count: number }
export const delivery = 100
export const bagTotal = (bag: Line[]) => bag.reduce((sum, line) => sum + findProduct(line.id).price * line.count, 0)
/** Puts pieces in the bag, or takes them out with a negative `by`; a line without pieces disappears. */
export function changeBag(bag: Line[], item: Omit<Line, 'count'>, by: number): Line[] {
  const same = (line: Line) => line.id === item.id && line.colour === item.colour && line.size === item.size
  if (!bag.some(same)) return by > 0 ? [...bag, { id: item.id, colour: item.colour, size: item.size, count: by }] : bag
  return bag.map((line) => (same(line) ? { ...line, count: line.count + by } : line)).filter((line) => line.count > 0)
}
export const srd = (amount: number) => `SRD ${amount.toLocaleString('en-US')}`
