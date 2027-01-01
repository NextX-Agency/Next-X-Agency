import type { Product } from './products'

export const sizes = ['S', 'M', 'L', 'XL']
/** How somebody likes to wear it, in sizes up or down from what they usually take. */
export const fits = [{ label: 'Close', step: -1 }, { label: 'Easy', step: 0 }, { label: 'Extra room', step: 1 }]

/** The size to take and why. Without `size` there is none to put in the bag. */
export function advise({ sizes: made, soldOut }: Pick<Product, 'sizes' | 'soldOut'>, usual: string, step: number): { size?: string; why: string } {
  const wanted = sizes.indexOf(usual) + step
  const largest = made[made.length - 1]
  if (wanted > sizes.indexOf(largest)) return { why: `We make this one up to ${largest}, and that would be too small for you.` }
  const size = sizes[Math.max(0, wanted)]
  if (soldOut?.includes(size)) return { why: `You would take ${size}, and that one is sold out.` }
  if (wanted < 0) return { size, why: 'S is our smallest, and it falls wide on you.' }
  if (step < 0) return { size, why: `Our cut is wide. One size under your usual ${usual} sits closer.` }
  if (step > 0) return { size, why: `One size over your usual ${usual} gives you the extra room.` }
  return { size, why: `Your usual ${usual} is right. Our cut is already wide.` }
}

/** Where the hem ends on somebody of this height, from common body proportions. */
export function hemAt({ from, cm }: NonNullable<Product['length']>, height: number) {
  const aboveFloor = (height * (from === 'shoulder' ? 0.818 : 0.61) - cm) / height
  if (aboveFloor < 0) return 'on the floor, so have it taken up'
  if (aboveFloor < 0.04) return 'at your feet'
  if (aboveFloor < 0.12) return 'just above your ankle'
  if (aboveFloor < 0.22) return 'halfway down your calf'
  return 'just under your knee'
}
