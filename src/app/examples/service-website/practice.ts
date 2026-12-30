/** What the practice knows: treatments, who does them, and which times are still free. */

export const team = {
  ramdin: { name: 'Dr. S. Ramdin', photo: '/demo-assets/denta-ramdin.webp', role: 'Dentist, root canals', speaks: 'Dutch, English, Sarnami' },
  pinas: { name: 'Dr. M. Pinas', photo: '/demo-assets/denta-pinas.webp', role: 'Dentist, children and braces', speaks: 'Dutch, Sranantongo' },
  wongso: { name: 'L. Wongso', photo: '/demo-assets/denta-wongso.webp', role: 'Oral hygienist', speaks: 'Dutch, English, Javanese' },
}
export type Person = keyof typeof team
export type Show = 'mirror' | 'polish' | 'filling' | 'xray' | 'braces'

export type Treatment = { name: string; minutes: number; price: string; short: string; steps: string[]; by: Person[]; show: Show }
export const treatments: Treatment[] = [
  { name: 'Check-up', minutes: 30, price: 'SRD 450', short: 'Twice a year, with X-rays when needed.', by: ['ramdin', 'pinas'], show: 'mirror', steps: ['We look at teeth, gums and old fillings.', 'You see the X-ray on the screen next to the chair.', 'You go home with a written plan and its price.'] },
  { name: 'Cleaning', minutes: 40, price: 'SRD 600', short: 'Tartar and stains, plus advice for at home.', by: ['wongso'], show: 'polish', steps: ['The hygienist removes tartar above and under the gum line.', 'We polish away coffee and tea stains.', 'You get the right brush size for the gaps between your teeth.'] },
  { name: 'Filling', minutes: 45, price: 'from SRD 850', short: 'White fillings, matched to your tooth.', by: ['ramdin', 'pinas'], show: 'filling', steps: ['We numb the tooth and wait until you feel nothing.', 'The decay comes out and the filling goes in, layer by layer.', 'We check your bite before you leave the chair.'] },
  { name: 'Root canal', minutes: 90, price: 'from SRD 3,200', short: 'Saves a tooth that would otherwise be pulled.', by: ['ramdin'], show: 'xray', steps: ['An X-ray shows how deep the infection goes.', 'We clean and seal the canals, often in one visit.', 'A crown can follow later. You decide after we give the price.'] },
  { name: 'Braces and aligners', minutes: 60, price: 'after intake', short: 'For children and adults.', by: ['pinas'], show: 'braces', steps: ['A scan replaces the bite of putty.', 'You see the expected result before you say yes.', 'Check-ups every six weeks, on a fixed weekday.'] },
]
export const findTreatment = (name: string) => treatments.find((item) => item.name === name)

/** What people say when a tooth hurts, and what we plan time for. The dentist still looks first. */
export const complaints = [
  { says: 'With cold or sweet', plan: 'Filling', why: 'Often a small hole or an old filling that leaks.' },
  { says: 'When I bite', plan: 'Check-up', why: 'Can be a crack or a filling that is too high. We look first.' },
  { says: 'All the time, also at night', plan: 'Root canal', why: 'That can be the nerve. Call us too, so we can see you sooner.' },
]

const names = ['front tooth', 'second front tooth', 'corner tooth', 'first small molar', 'second small molar', 'big molar', 'back molar']
/** Dentists number teeth by quarter and place. The drawing works like a mirror: your left is on the left. */
export function toothName(tooth: number) {
  const quarter = Math.floor(tooth / 10)
  return `${names[(tooth % 10) - 1]}, ${quarter <= 2 ? 'top' : 'bottom'} ${quarter === 2 || quarter === 3 ? 'left' : 'right'}`
}

const diary: Record<number, [string, Person][]> = {
  1: [['08:30', 'wongso'], ['10:30', 'ramdin'], ['11:15', 'pinas']],
  2: [['09:00', 'ramdin'], ['14:30', 'pinas'], ['15:15', 'wongso']],
  3: [['08:30', 'pinas'], ['10:30', 'wongso'], ['13:00', 'ramdin']],
  4: [['09:45', 'wongso'], ['13:00', 'pinas'], ['15:00', 'ramdin']],
  5: [['08:30', 'ramdin'], ['09:45', 'pinas'], ['11:00', 'wongso']],
}
/** Fixed public holidays, as day/month. */
const closed = ['1/1', '1/5', '1/7', '9/8', '10/10', '25/11', '25/12', '26/12']
export type Slot = { id: string; day: string; date: string; time: string; who: Person }

/** Free times on the next five days the practice is open, only with people who do this treatment. */
export function freeSlots(today: Date, treatment = ''): Slot[] {
  const by = findTreatment(treatment)?.by ?? ['ramdin', 'pinas']
  const slots: Slot[] = []
  const day = new Date(today)
  for (let found = 0; found < 5;) {
    day.setDate(day.getDate() + 1)
    const times = diary[day.getDay()]
    if (!times || closed.includes(`${day.getDate()}/${day.getMonth() + 1}`)) continue
    found++
    const label = day.toLocaleDateString('en-GB', { weekday: 'short' })
    const date = day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
    for (const [time, who] of times) if (by.includes(who)) slots.push({ id: `${label} ${date}, ${time}`, day: label, date, time, who })
  }
  return slots
}
