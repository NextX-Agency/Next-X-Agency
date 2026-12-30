/** `focus` is the part of the photo that has to stay in the frame. */
export type Look = { photo: string; headline: string; button: string; focus?: string }
export type Site = {
  name: string
  domain: string
  colours: [ground: string, ink: string, accent: string, onAccent: string]
  /** Newest first. */
  looks: Look[]
  storage: number
  traffic: number
  busy: string
  time: string
  domainLeft: string
  certificateLeft: string
  /** Position in the 30 days, 0 is 29 days ago. */
  events: Record<number, { down: boolean; text: string }>
  messages: { time: string; text: string }[]
}

export const sites: Site[] = [
  {
    name: 'KaderBouw', domain: 'kaderbouw.example', colours: ['#f4ead8', '#3a1a12', '#8f2f22', '#ffffff'],
    looks: [
      { photo: 'kader-porch', headline: 'We build houses that stay cool', button: 'See our houses' },
      { photo: 'kader-wood', headline: 'Wooden houses, built and restored', button: 'See our houses' },
      { photo: 'kader-roof', headline: 'A new roof before the rain', button: 'Ask for a price' },
    ],
    storage: 3.4, traffic: 21, busy: 'Mostly photos of building sites.', time: '03:12', domainLeft: 'Yours for another 8 months', certificateLeft: 'Renews by itself in 11 weeks',
    events: { 12: { down: false, text: 'slow for 20 minutes, never offline' } },
    messages: [{ time: '13:04', text: 'kaderbouw.example is slow. Pages take 4 seconds.' }, { time: '13:24', text: 'kaderbouw.example is fast again. It was a busy moment, nothing broke.' }],
  },
  {
    name: 'Bloom', domain: 'bloom.example', colours: ['#dcebf4', '#4d1013', '#b3262b', '#ffffff'],
    looks: [
      { photo: 'bloom-red-dress', headline: 'The red dress is back', button: 'Shop dresses', focus: '50% 0%' },
      { photo: 'bloom-white-dress', headline: 'White, for the hottest days', button: 'Shop dresses', focus: '50% 0%' },
      { photo: 'bloom-bag', headline: 'One bag for the whole week', button: 'Shop bags' },
    ],
    storage: 6.1, traffic: 64, busy: 'Busiest on Friday evening.', time: '03:20', domainLeft: 'Yours for another 7 months', certificateLeft: 'Renews by itself in 9 weeks',
    events: { 21: { down: true, text: 'offline for 11 minutes, from 02:40' } },
    messages: [{ time: '02:41', text: 'bloom.example does not answer.' }, { time: '02:51', text: 'bloom.example is online again. The data centre restarted a server.' }],
  },
  {
    name: 'Warung Indah', domain: 'warungindah.example', colours: ['#0c6a64', '#ffffff', '#ffd23e', '#2b1a00'],
    looks: [
      { photo: 'warung-nasi', headline: 'Fresh from the wok until nine', button: 'See the menu' },
      { photo: 'warung-saoto', headline: 'It is saoto weather', button: 'See the menu' },
      { photo: 'warung-pom', headline: 'Pom, by the tray', button: 'Order a tray' },
    ],
    storage: 1.2, traffic: 12, busy: 'Quiet, except around noon.', time: '03:27', domainLeft: 'Yours for another 11 months', certificateLeft: 'Renews by itself in 5 weeks',
    events: { 4: { down: false, text: 'slow for 6 minutes at noon' }, 5: { down: false, text: 'slow for 9 minutes at noon' } },
    messages: [{ time: '12:10', text: 'warungindah.example is slow. Many people open the menu at once.' }, { time: '12:19', text: 'warungindah.example is fast again.' }],
  },
]

/** The seven copies, newest first, and which look the site had that night. */
export const copies = ['Today', 'Yesterday', '2 days ago', '3 days ago', '4 days ago', '5 days ago', '6 days ago']
export const lookOf = [0, 1, 1, 1, 2, 2, 2]

export const limits = { storage: 10, traffic: 100 }
/** A photo on a website is about 3 MB, a visit about 2.5 MB. */
export const photosLeft = (site: Site) => Math.floor((limits.storage - site.storage) / 0.003 / 100) * 100
export const visits = (site: Site) => Math.round(site.traffic / 0.0025 / 100) * 100
