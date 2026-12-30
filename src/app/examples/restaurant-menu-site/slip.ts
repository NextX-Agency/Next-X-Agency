/** The menu, the opening hours and the sums on the order slip. */

export const menu: { title: string; dishes: [name: string, what: string, price: number, photo?: string][] }[] = [
  { title: 'Roti', dishes: [['Roti kip', 'Chicken masala, potato, yardlong beans, egg', 165, 'roti-table'], ['Roti lam', 'Slow-cooked lamb, potato, yardlong beans', 210], ['Vegetarian roti', 'Pumpkin, potato, yardlong beans, egg', 140]] },
  { title: 'Javanese', dishes: [['Saoto', 'Clear chicken soup, rice, bean sprouts, crispy potato', 120, 'saoto'], ['Nasi goreng', 'Fried rice, sweet soy chicken, fried plantain', 150, 'nasi'], ['Bami goreng', 'Fried noodles, sweet soy chicken, pickle', 150], ['Petjel', 'Steamed vegetables with peanut sauce', 95]] },
  { title: 'Creole', dishes: [['Moksi alesi', 'Rice cooked with salted meat, chicken and coconut', 170], ['Pom', 'Oven dish of pomtayer and chicken, on bread or with rice', 135, 'pom']] },
  { title: 'Drinks and sweet', dishes: [['Dawet', 'Coconut milk, rose syrup, pandan jelly, ice', 55, 'dawet'], ['Ginger beer', 'Made here. It bites.', 45], ['Bojo', 'Cassava and coconut cake', 50]] },
]
const prices = new Map(menu.flatMap((group) => group.dishes.map(([name, , price]) => [name, price] as const)))

export type Order = Record<string, number>
/** One more or one less of a dish. A dish at zero leaves the slip. */
export function change(order: Order, dish: string, by: number): Order {
  const count = Math.min(20, (order[dish] ?? 0) + by)
  const next = { ...order, [dish]: count }
  if (count <= 0) delete next[dish]
  return next
}
export const countOf = (order: Order) => Object.values(order).reduce((sum, count) => sum + count, 0)
export const totalOf = (order: Order) => Object.entries(order).reduce((sum, [dish, count]) => sum + count * (prices.get(dish) ?? 0), 0)
export const priceOf = (dish: string) => prices.get(dish) ?? 0

/** Opening hours in Paramaribo (UTC-3 all year). Index 0 is Sunday. */
export const hours: ([number, number] | null)[] = [[16, 22], null, [11, 21], [11, 21], [11, 21], [11, 23], [11, 23]]
export const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** `minute` counts from 1970 in Paramaribo time. */
export function openStatus(minute: number) {
  const now = new Date(minute * 60_000)
  const day = now.getUTCDay()
  const today = hours[day]
  const time = now.getUTCHours()
  if (today && time >= today[0] && time < today[1]) return { day, open: true, text: `Open now, until ${today[1]}:00` }
  if (today && time < today[0]) return { day, open: false, text: `Opens today at ${today[0]}:00` }
  let next = (day + 1) % 7
  while (!hours[next]) next = (next + 1) % 7
  return { day, open: false, text: `Closed now, opens ${days[next]} at ${hours[next]![0]}:00` }
}

/** Times you can still sit down on that day: every hour, the last one two hours before we close. */
export function tableTimes(day: string) {
  const open = hours[days.indexOf(day)]
  if (!open) return []
  return Array.from({ length: open[1] - open[0] - 1 }, (_, i) => `${open[0] + i}:00`)
}
