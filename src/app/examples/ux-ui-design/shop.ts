export type Reason = 'chat' | 'stock' | 'account' | 'form' | 'delivery'
export type Version = 'today' | 'repaired'
export type Shop = {
  version: Version
  screen: 'product' | 'account' | 'form' | 'total' | 'checkout' | 'done'
  colour: 'Black' | 'Blue' | 'Sand'
  notice: null | 'stock' | 'chat' | 'form' | 'empty'
  filled: string[]
  /** The old form throws everything away once. After that it lets you through. */
  failed: boolean
  pickup: boolean
  felt: Reason[]
  taps: number
}
export type Tap =
  | { do: 'colour'; colour: Shop['colour'] }
  | { do: 'fill'; field: string }
  | { do: 'pickup'; pickup: boolean }
  | { do: 'add' | 'chat' | 'close' | 'register' | 'next' | 'order' }

export const price = 1899
export const delivery = 75
export const oldFields = ['address', 'email', 'password']
export const newFields = ['address', 'email']

/** The old shop starts on the colour that is sold out, the new one on a colour you can buy. */
export function open(version: Version): Shop {
  return { version, screen: 'product', colour: version === 'today' ? 'Blue' : 'Black', notice: null, filled: [], failed: false, pickup: false, felt: [], taps: 0 }
}

/** One tap on the phone. */
export function tap(shop: Shop, action: Tap): Shop {
  const next = { ...shop, taps: shop.taps + 1 }
  const feel = (reason: Reason) => (shop.felt.includes(reason) ? shop.felt : [...shop.felt, reason])
  const today = shop.version === 'today'

  switch (action.do) {
    case 'colour': {
      // The chat jumps open by itself, over the button you need next.
      const chat = today && !shop.felt.includes('chat')
      return { ...next, colour: action.colour, notice: chat ? 'chat' : null, felt: chat ? feel('chat') : shop.felt }
    }
    case 'chat': return { ...next, notice: 'chat', felt: feel('chat') }
    case 'close': return { ...next, notice: null }
    case 'add':
      if (!today) return { ...next, screen: 'checkout' }
      if (shop.colour === 'Blue') return { ...next, notice: 'stock', felt: feel('stock') }
      return { ...next, screen: 'account', felt: feel('account') }
    case 'register': return { ...next, screen: 'form' }
    case 'fill': return { ...next, notice: null, filled: shop.filled.includes(action.field) ? shop.filled : [...shop.filled, action.field] }
    case 'pickup': return { ...next, pickup: action.pickup }
    case 'next':
      if (oldFields.some((field) => !shop.filled.includes(field))) return { ...next, notice: 'empty' }
      if (!shop.failed) return { ...next, notice: 'form', failed: true, filled: [], felt: feel('form') }
      return { ...next, screen: 'total', felt: feel('delivery') }
    case 'order':
      if (!today && newFields.some((field) => !shop.filled.includes(field))) return { ...next, notice: 'empty' }
      return { ...next, screen: 'done', notice: null }
  }
}

/** The shortest way through each version, for whoever has not tried it yet. */
export const fewestTaps: Record<Version, number> = { today: 14, repaired: 4 }
