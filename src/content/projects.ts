/**
 * Client and studio-owned work. Only facts that can be checked on the live site
 * belong here: no results, no quotes, no invented scope.
 */

import type { Discipline } from './disciplines'

export type ProjectImage = {
  src: string
  alt: string
  width: number
  height: number
  caption?: string
  credit?: string
}

/**
 * A group of pieces on a design project page. `posters` is a wall of portrait
 * posts; `spread` puts the first piece large beside the line, with any others
 * in an equal row below it.
 */
export type ProjectSet = {
  title: string
  line?: string
  layout: 'posters' | 'spread'
  images: ProjectImage[]
}

export type Project = {
  slug: string
  index: string
  name: string
  type: string
  discipline: Discipline
  presentation:
    'website' | 'software' | 'photography' | 'branding' | 'marketing' | 'video'
  status: 'draft' | 'published'
  origin: 'client' | 'studio'
  /** A few words under the name on a project stage. */
  tagline: string
  /**
   * Stage colours taken from the project's own brand; `glow` lights the stage
   * from below. `accent` replaces the NextX orange on a design project's own
   * page, so bullets, full stops and buttons match the work (`accentText` is
   * the AA-safe shade for small text on paper).
   */
  tone: { bg: string; fg: string; dark: boolean; glow?: string; accent?: string; accentText?: string }
  /** Shown large on the homepage. Keep to two or three. */
  featured?: boolean
  contribution: string
  /** One line for overviews. */
  summary: string
  /** A short paragraph for the project page. */
  intro: string
  url?: string
  host?: string
  stack?: string
  year?: number
  client?: string
  seo?: { title?: string; description?: string }
  video?: {
    src: string
    poster: ProjectImage
    title: string
    captions?: string
  }
  relation?: string
  /** What a visitor can see and use on the live site. */
  features?: string[]
  cover: ProjectImage
  gallery?: ProjectImage[]
  mobile?: ProjectImage
  /** Design projects: portrait pieces fanned out on the project stage, centre piece in the middle. */
  fan?: ProjectImage[]
  /** Design projects: the work, grouped by kind of piece. */
  sets?: ProjectSet[]
  /** Design projects: colours sampled from the work itself. */
  palette?: { name: string; hex: string }[]
}

/** Feed posts in Instagram's 4:5. */
const post = { width: 1280, height: 1600 }
/** Captures made at 1.5× and 2× for sharp device mockups. */
const desktopHd = { width: 2400, height: 1500 }
const phoneHd = { width: 860, height: 1864 }
/** A feed post from `public/work`, in 4:5. */
const piece = (file: string, alt: string, caption?: string): ProjectImage => ({ src: `/work/${file}.jpg`, alt, ...(caption ? { caption } : {}), ...post })

/** Social media work for clients: feed posts, menus and holiday greetings. */
const socialProjects: Project[] = [
  {
    slug: 'mighty-racks',
    index: '03',
    name: 'Mighty Racks',
    type: 'Social media',
    discipline: 'marketing',
    presentation: 'marketing',
    status: 'published',
    origin: 'client',
    tagline: 'Meat, fire and gold. A feed you can almost smell.',
    tone: { bg: '#17130b', fg: '#ffffff', dark: true, glow: 'rgba(245, 183, 18, 0.5)', accent: '#9c6400', accentText: '#8a6200' },
    contribution: 'Social media design: weekly deals, menus, event posts and holiday greetings.',
    client: 'Mighty Racks',
    year: 2026,
    summary: 'Feed posts for a grill restaurant in Paramaribo: Wednesday deals, a Christmas menu and holiday greetings.',
    intro:
      'Mighty Racks is a grill restaurant on Van Sommelsdijckstraat in Paramaribo. Every post shares one look: black and gold, glowing line art, the meat up close and the address at the foot. Wednesday deals, a party platter, the Christmas menu, the Pakiras Bike Fest stand and greetings for every holiday.',
    seo: {
      title: 'Mighty Racks — social media design',
      description: 'Social media design for Mighty Racks in Paramaribo: Wednesday deals, a Christmas menu, event posts and holiday greetings.',
    },
    features: [
      'Weekly “Thank God it’s Wednesday” deals',
      'A Christmas menu with three dishes and prices',
      'Event post for the Pakiras Bike Fest stand',
      'Greetings for Diwali, Mannendag and Srefidensi',
      'Holiday opening hours',
      'Feed posts in Instagram’s 4:5 format',
    ],
    cover: piece('mighty-racks-meat-party', 'Mighty Racks “Mighty Meat Party” post with a full platter for five to seven people'),
    fan: [
      piece('mighty-racks-srefidensi', 'Mighty Racks Srefidensi post: a steak with the Surinamese flag'),
      piece('mighty-racks-chop-em-up', 'Mighty Racks “Chop Em Up!” Wednesday deal with pork chop and baby back ribs'),
      piece('mighty-racks-meat-party', 'Mighty Racks “Mighty Meat Party” post with a full platter'),
      piece('mighty-racks-christmas', 'Mighty Racks Christmas special menu with three dishes'),
      piece('mighty-racks-pakiras', 'Mighty Racks at the Pakiras Bike Fest street party'),
    ],
    sets: [
      {
        title: 'Deals and menus',
        line: 'Prices big, food bigger. Every deal says what, when and how much at a glance.',
        layout: 'posters',
        images: [
          piece('mighty-racks-meat-party', 'Mighty Meat Party, Wednesday 11 November: a platter for five to seven people for $130', 'Mighty Meat Party'),
          piece('mighty-racks-chop-em-up', '“Chop Em Up!” on 18 November: pork chop and baby back ribs at Wednesday prices', 'Wednesday deal'),
          piece('mighty-racks-christmas', 'Christmas special menu, 14 to 26 December, with chicken, fish and surf-and-turf dishes', 'Christmas menu'),
          piece('mighty-racks-pakiras', 'Mighty Racks at the Pakiras Bike Fest, 21 November 2026, with time, place and entertainment', 'Pakiras Bike Fest'),
        ],
      },
      {
        title: 'Holidays',
        line: 'Greetings in the same black and gold, so the feed stays one brand all year.',
        layout: 'posters',
        images: [
          piece('mighty-racks-diwali', 'Shubh Diwali greeting with a glowing oil lamp', 'Diwali'),
          piece('mighty-racks-mannendag', 'Fijne Mannendag greeting with two cocktails raised over the grill', 'Mannendag'),
          piece('mighty-racks-srefidensi', '“Wan switi Srefidensi” with a steak and the Surinamese flag', 'Srefidensi'),
          piece('mighty-racks-holidays', '“Fijne Feestdagen” post with the opening days around Christmas and New Year', 'Holiday hours'),
        ],
      },
    ],
  },
  {
    slug: 'alegria',
    index: '05',
    name: 'Alegria',
    type: 'Social media',
    discipline: 'marketing',
    presentation: 'marketing',
    status: 'published',
    origin: 'client',
    tagline: 'Serving happiness since 1983, in red and green.',
    tone: { bg: '#9e0f16', fg: '#ffffff', dark: true, glow: 'rgba(64, 196, 92, 0.45)', accent: '#d9201f', accentText: '#c41d1d' },
    contribution: 'Social media design: anniversary, events, opening hours, vouchers and holiday greetings.',
    client: 'Alegria',
    year: 2026,
    summary: 'Feed posts for Alegria in Paramaribo: a 43rd anniversary, a Kinderdag weekend, ice-cream vouchers and holiday greetings.',
    intro:
      'Alegria has served happiness since 1983, from Keizerstraat and Johannes Mungrastraat in Paramaribo. The feed runs on the brand’s own red and green: a 43rd anniversary, a Kinderdag weekend with a DJ and a clown, the December hours, ice-cream vouchers to give at Christmas and greetings for Divali and Mannendag.',
    seo: {
      title: 'Alegria — social media design',
      description: 'Social media design for Alegria in Paramaribo: a 43rd anniversary post, a Kinderdag weekend, December hours, vouchers and holiday greetings.',
    },
    features: [
      'The 43rd anniversary',
      'A Kinderdag weekend with package and prices',
      'December opening hours on a calendar',
      'Ice-cream vouchers as a Christmas gift',
      'Greetings for Divali and Mannendag',
      'Feed posts in Instagram’s 4:5 format',
    ],
    cover: piece('alegria-anniversary', 'Alegria 43rd anniversary post with a birthday cake and candles'),
    fan: [
      piece('alegria-divali', 'Alegria Subh Divali post with sweets and oil lamps'),
      piece('alegria-kinderdag', 'Alegria Kinderdag weekend post with Santa and Stitch'),
      piece('alegria-anniversary', 'Alegria 43rd anniversary post with a birthday cake'),
      piece('alegria-voucher', 'Alegria ice-cream voucher post'),
      piece('alegria-mannendag', 'Alegria Fijne Mannendag post'),
    ],
    sets: [
      {
        title: 'In the feed',
        line: 'Red, green and the crowned A in every post, with both addresses at the foot.',
        layout: 'posters',
        images: [
          piece('alegria-anniversary', '“43rd Anniversary”: a birthday cake with candles and green balloons', '43rd anniversary'),
          piece('alegria-kinderdag', 'Kinderdag weekend, 4 to 6 December, with DJ, clown and a package for SRD 750', 'Kinderdag weekend'),
          piece('alegria-december', 'December calendar with the days Alegria is closed and the New Year’s Eve hours', 'December hours'),
          piece('alegria-voucher', '“Klein cadeau, grote glimlach”: an ice-cream cone and the Alegria ice-cream voucher', 'Ice-cream voucher'),
          piece('alegria-divali', 'Subh Divali greeting with a tray of sweets ringed by oil lamps', 'Divali'),
          piece('alegria-mannendag', 'Fijne Mannendag: a man biting into fried chicken from an Alegria bucket', 'Mannendag'),
        ],
      },
    ],
  },
  {
    slug: 'pannekoek-poffertjes-cafe',
    index: '07',
    name: 'Pannekoek & Poffertjes Café',
    type: 'Social media',
    discipline: 'marketing',
    presentation: 'marketing',
    status: 'published',
    origin: 'client',
    tagline: 'Pancakes, pasta and every holiday in between.',
    tone: { bg: '#1d2d78', fg: '#ffffff', dark: true, glow: 'rgba(236, 74, 44, 0.5)', accent: '#c8361b', accentText: '#c8361b' },
    contribution: 'Social media design: menus, weekend deals, Kinderdag and holiday greetings.',
    client: 'Het Pannekoek & Poffertjes Café',
    year: 2026,
    summary: 'Feed posts for Het Pannekoek & Poffertjes Café in Paramaribo: menus, weekend deals, Kinderdag and holiday greetings.',
    intro:
      'Het Pannekoek & Poffertjes Café serves pancakes, poffertjes and more on Van Sommelsdijckstraat in Paramaribo. The posts are bright and warm: a pasta weekend, Srefidensi specials, a Christmas menu, Kinderdag deals and a wall of children’s drawings, and greetings for Diwali and Mannendag.',
    seo: {
      title: 'Pannekoek & Poffertjes Café social posts',
      description: 'Social media design for Het Pannekoek & Poffertjes Café in Paramaribo: menus, weekend deals, Kinderdag posts and holiday greetings.',
    },
    features: [
      'A pasta weekend with the full menu and prices',
      'Srefidensi and Kinderdag specials',
      'A Christmas specials menu',
      'Kinderdag post with drawings by young guests',
      'Greetings for Diwali and Mannendag, and the December hours',
      'Feed posts in Instagram’s 4:5 format',
    ],
    cover: piece('pannekoek-pasta', 'Pasta Extravaganza post with the pasta menu and prices'),
    fan: [
      piece('pannekoek-diwali', 'Pannekoek & Poffertjes Café Shubh Diwali post'),
      piece('pannekoek-kinderdag', 'Kinderdag Special post with three kids’ plates'),
      piece('pannekoek-mannendag', 'Fijne Mannendag post with a stack of pancakes'),
      piece('pannekoek-pasta', 'Pasta Extravaganza post with the menu'),
      piece('pannekoek-christmas', 'Christmas specials menu post'),
    ],
    sets: [
      {
        title: 'Menus and deals',
        line: 'Clear prices on a warm table, and the address on every post.',
        layout: 'posters',
        images: [
          piece('pannekoek-pasta', '“Pasta Extravaganza”, 13 to 15 November, with five pasta dishes and their prices', 'Pasta weekend'),
          piece('pannekoek-srefidensi', 'Srefi Densi specials for 24 and 25 November with Surinamese dishes and prices', 'Srefidensi specials'),
          piece('pannekoek-kinderdag', 'Kinderdag Special with three kids’ plates for 4 and 5 December', 'Kinderdag deal'),
          piece('pannekoek-christmas', 'Christmas specials menu, 14 to 26 December, on a green background with presents', 'Christmas menu'),
        ],
      },
      {
        title: 'Holidays',
        line: 'From children’s drawings to a stack of pancakes for Mannendag.',
        layout: 'posters',
        images: [
          piece('pannekoek-kinderdag-gallery', '“Trots op onze kleine picasso’s”: drawings by young guests around a pancake', 'Kinderdag gallery'),
          piece('pannekoek-diwali', 'Shubh Diwali greeting with decorated oil lamps', 'Diwali'),
          piece('pannekoek-mannendag', 'Fijne Mannendag, “ook hij heeft een zoete kant”, with pancakes and syrup', 'Mannendag'),
          piece('pannekoek-december', 'December 2026 calendar with Christmas and New Year’s Eve crossed out', 'December hours'),
        ],
      },
    ],
  },
  {
    slug: 'amirahs',
    index: '08',
    name: 'Amirah’s',
    type: 'Social media',
    discipline: 'marketing',
    presentation: 'marketing',
    status: 'published',
    origin: 'client',
    tagline: 'Warm light, good food, a calm feed.',
    tone: { bg: '#24170f', fg: '#f6ead7', dark: true, glow: 'rgba(222, 170, 80, 0.45)', accent: '#9a6a1c', accentText: '#8f6114' },
    contribution: 'Social media design: breakfast, drinks, reservations and opening hours.',
    client: 'Amirah’s Café & Restaurant',
    year: 2026,
    summary: 'Feed posts for Amirah’s Café & Restaurant in Zorg en Hoop: breakfast, house-made drinks, reservations and opening hours.',
    intro:
      'Amirah’s is a halal café and restaurant on Goudenregenstraat in Zorg en Hoop. The feed lets the food lead: warm evening light, one dish or drink per post, the crest at the top and the hours and address at the foot. Breakfast, house-made drinks, December reservations and later weekend hours.',
    seo: {
      title: 'Amirah’s — social media design',
      description: 'Social media design for Amirah’s Café & Restaurant in Zorg en Hoop, Paramaribo: breakfast, drinks, reservations and opening hours.',
    },
    features: [
      'Breakfast posts with the opening hours',
      'House-made drinks, including lactose-free',
      'December reservations',
      'New weekend opening hours',
      'The crest and halal mark on every post',
      'Feed posts in Instagram’s 4:5 format',
    ],
    cover: piece('amirahs-drinks', 'Amirah’s “Verfris je dag” post with three iced drinks'),
    fan: [
      piece('amirahs-bagel', 'Amirah’s “Bagel & Ei” breakfast post'),
      piece('amirahs-december', 'Amirah’s December reservations post'),
      piece('amirahs-drinks', 'Amirah’s “Verfris je dag” drinks post'),
      piece('amirahs-breakfast', 'Amirah’s breakfast post with waffles'),
      piece('amirahs-weekend', 'Amirah’s post with later weekend hours'),
    ],
    sets: [
      {
        title: 'Breakfast',
        line: 'One plate, close up, with the hours beside it.',
        layout: 'posters',
        images: [
          piece('amirahs-bagel', '“Bagel & Ei, zo hoort een ochtend te smaken”: a bagel with scrambled egg', 'Bagel & Ei'),
          piece('amirahs-sandwich', '“Een mondvol voor de ochtend”: a filled sandwich with the opening hours', 'Breakfast sandwich'),
          piece('amirahs-breakfast', '“Kom je lekker ontbijten?”: waffles with ice cream, from 8 AM to 12 PM', 'Waffles'),
          piece('amirahs-toast', '“Switi & Fris”: toast with salad and an iced drink', 'Toast and salad'),
        ],
      },
      {
        title: 'Drinks and hours',
        line: 'House-made drinks, reservations for the holidays and the new weekend hours.',
        layout: 'posters',
        images: [
          piece('amirahs-drinks', '“Verfris je dag”: berry iced tea, raspberry soda and tiramisu latte', 'Three drinks'),
          piece('amirahs-drinks-share', '“De lekkerste drankjes om te delen”: three iced drinks, all made in house', 'Drinks to share'),
          piece('amirahs-december', '“December reserveringen zijn open”: lamb chops and a cocktail with the opening hours', 'December reservations'),
          piece('amirahs-weekend', '“We zijn later open in het weekend!”: a plate of pasta with the new hours', 'Weekend hours'),
        ],
      },
    ],
  },
  {
    slug: 'seven-brands',
    index: '09',
    name: 'Seven brands',
    type: 'Posts and flyers',
    discipline: 'marketing',
    presentation: 'marketing',
    status: 'published',
    origin: 'client',
    tagline: 'From laser tag to perfume, each in its own voice.',
    tone: { bg: '#26103f', fg: '#ffffff', dark: true, glow: 'rgba(224, 54, 159, 0.5)', accent: '#c42a8a', accentText: '#b8237f' },
    contribution: 'Event posts, ad creatives and print flyers for seven clients.',
    year: 2026,
    summary: 'Posts and flyers for seven brands: a club night, a car fest, laser tag, burgers, perfume, a restaurant and a car dealer.',
    intro:
      'Not every brand needs a full campaign. These are single pieces for seven clients, each in the brand’s own look: a club night by Influx Events, the Luxatic Motors Carfest with Hakrinbank, Red Dot Laser Games, Tapamofo Burgers, Vellour’s Black Friday, a thank-you from Micki’s Palace in Commewijne and two print flyers for Japan Motors.',
    seo: {
      title: 'Posts and flyers for seven brands',
      description: 'Event posts, ad creatives and flyers for Influx Events, Luxatic Motors, Red Dot Laser Games, Tapamofo, Vellour, Micki’s Palace and Japan Motors.',
    },
    features: [
      'A coming-soon post for a club night',
      'A car fest with a bank, with every requirement listed',
      'Ad creatives for laser tag, burgers and perfume',
      'A thank-you post for a new location',
      'Two print flyers for a car dealer',
    ],
    cover: piece('influx-lush', 'Influx Events “Lush, No Limits” coming-soon post for 26 December 2026'),
    fan: [
      piece('red-dot-lasertag', 'Red Dot Laser Games laser tag flyer'),
      piece('luxatic-carfest', 'Luxatic Motors Carfest Christmas edition post'),
      piece('influx-lush', 'Influx Events “Lush” coming-soon post'),
      piece('vellour-black-friday', 'Vellour Black Friday post'),
      piece('tapamofo-holidays', 'Tapamofo Burgers “We’re back for the holidays” post'),
    ],
    sets: [
      {
        title: 'Posts',
        line: 'Every brand in its own look. What stays the same: the offer first, the details at a glance.',
        layout: 'posters',
        images: [
          piece('influx-lush', '“Lush, No Limits”: a coming-soon post for a club night on 26 December 2026 by Influx Events and The Social Club', 'Influx Events'),
          piece('luxatic-carfest', 'Carfest Christmas edition by Luxatic Motors and Hakrinbank, 12 December 2026, with the documents to bring', 'Luxatic Motors'),
          piece('red-dot-lasertag', 'Laser tag flyer for Red Dot Laser Games: two kids with glowing blasters, booking number and minimum age', 'Red Dot Laser Games'),
          piece('tapamofo-holidays', '“We’re back for the holidays”: hands holding three burgers, for Tapamofo Burgers', 'Tapamofo Burgers'),
          piece('vellour-black-friday', 'Vellour Black Friday, 24 to 28 November: six Orientica perfumes on a pedestal, now $70 each', 'Vellour'),
          piece('mickis-commewijne', '“Thank You Commewijne!”: loaded fries in front of the Micki’s Palace sign', 'Micki’s Palace'),
        ],
      },
      {
        title: 'Print',
        line: 'Two flyers for Japan Motors: car financing and the documents it needs, and “Rijd weg in uw droomauto”.',
        layout: 'spread',
        images: [
          { src: '/work/japan-motors-flyers.jpg', alt: 'Two Japan Motors flyers on a table: one on car financing, one with a red car and “Droom auto”', caption: 'Japan Motors flyers', width: 2000, height: 1500 },
        ],
      },
    ],
  },
]

export const projectCatalog: Project[] = ([] as Project[]).concat([
  {
    slug: 'back-to-2k16',
    index: '01',
    name: 'Back to 2K16',
    type: 'Event campaign',
    discipline: 'branding-design',
    presentation: 'branding',
    status: 'published',
    origin: 'client',
    featured: true,
    tagline: '2026 is the new 2016. One look, from save-the-date to T-shirt.',
    tone: { bg: '#4a003f', fg: '#ffffff', dark: true, glow: 'rgba(195, 19, 127, 0.6)', accent: '#c3137f', accentText: '#a00f68' },
    contribution:
      'Campaign design for the event: social posts, ticket designs, sales-point flyers and the event T-shirt.',
    client: 'AFTR Events',
    year: 2026,
    summary:
      'A throwback-party campaign for AFTR Events × Zsa Zsa Zsu: social posts, three ticket tiers, flyers and merch.',
    intro:
      'Back to 2K16 is a throwback party by AFTR Events at Zsa Zsa Zsu Club in Paramaribo, on 28 November 2026. The campaign carries one look across every piece: hot pink and violet, sunset palms and the icons of 2016, from the unicorn frappuccino to shutter shades and the old Instagram logo. It runs from the first save-the-date to the ticket at the door and the T-shirt.',
    seo: {
      title: 'Back to 2K16 — event campaign design',
      description:
        'Graphic design for the Back to 2K16 party by AFTR Events × Zsa Zsa Zsu in Paramaribo: social posts, ticket designs, flyers and the event T-shirt.',
    },
    features: [
      'Save-the-date, line-up and DJ announcements',
      'Tickets in three tiers: Early Bird, Regular and OG',
      'Flyers for the ticket sales points across Paramaribo',
      'Sponsor, partner and pop-up event posts',
      'Event T-shirt with every sponsor on the back',
      'Feed posts in Instagram’s 4:5 format',
    ],
    palette: [
      { name: 'Hot pink', hex: '#e4027f' },
      { name: 'Magenta', hex: '#c3137f' },
      { name: 'Orchid', hex: '#c332b0' },
      { name: 'Violet', hex: '#732977' },
      { name: 'Night', hex: '#4a003f' },
      { name: 'Sunset', hex: '#c4715b' },
    ],
    cover: {
      src: '/work/back-to-2k16-feed.jpg',
      alt: 'Three Back to 2K16 posts: a save-the-date, an Instagram post and the line-up poster',
      width: 2000,
      height: 1333,
    },
    fan: [
      { src: '/work/back-to-2k16-hookah.jpg', alt: 'Back to 2K16 post announcing hookah by MO2 Shisha Rental', ...post },
      { src: '/work/back-to-2k16-dj-jessy.jpg', alt: 'Back to 2K16 DJ announcement for Jessy, between two glowing speakers', ...post },
      { src: '/work/back-to-2k16-save-the-date.jpg', alt: 'Back to 2K16 save-the-date note pinned to a calendar on 28 November', ...post },
      { src: '/work/back-to-2k16-tickets-here.jpg', alt: 'Back to 2K16 “Tickets available here” post with the Early Bird and Regular tickets', ...post },
      { src: '/work/back-to-2k16-sponsor.jpg', alt: 'Back to 2K16 official sponsor post for Micki’s Palace on a film strip', ...post },
    ],
    sets: [
      {
        title: 'In the feed',
        line: 'Every post shares one system: the crowned logo, a pink-to-sunset sky and the same contact block at the foot.',
        layout: 'spread',
        images: [
          {
            src: '/work/back-to-2k16-feed.jpg',
            alt: 'Three Back to 2K16 designs: a “Keep calm and save the date” card, an Instagram post with a postcard, and the line-up poster',
            caption: 'Save-the-date, the postcard post and the line-up poster',
            width: 2000,
            height: 1333,
          },
        ],
      },
      {
        title: 'Posts',
        line: 'Announcements, ticket sales and partners, each with its own 2016 prop.',
        layout: 'posters',
        images: [
          { src: '/work/back-to-2k16-save-the-date.jpg', alt: 'Save-the-date note pinned to a calendar on 28 November 2026', caption: 'Save the date', ...post },
          { src: '/work/back-to-2k16-dj-jessy.jpg', alt: 'DJ announcement for Jessy, between two glowing speakers', caption: 'DJ announcement', ...post },
          { src: '/work/back-to-2k16-tickets-here.jpg', alt: '“Tickets available here” post with the Early Bird and Regular tickets', caption: 'Tickets on sale', ...post },
          { src: '/work/back-to-2k16-sales-points.jpg', alt: '“Grab your tickets now” post listing four sales points with their addresses', caption: 'Sales points', ...post },
          { src: '/work/back-to-2k16-sponsor.jpg', alt: 'Official sponsor post for Micki’s Palace on a film strip', caption: 'Official sponsor', ...post },
          { src: '/work/back-to-2k16-sales-mickis.jpg', alt: '“Grab your tickets now” post for the Micki’s Palace sales point in Noord', caption: 'Sales point spotlight', ...post },
          { src: '/work/back-to-2k16-popup.jpg', alt: 'Pop-up event flyer with a pink and white shop awning, 14 November 2026', caption: 'Pop-up event', ...post },
          { src: '/work/back-to-2k16-hookah.jpg', alt: 'Hookah post for MO2 Shisha Rental with gold lettering and smoke', caption: 'Partner post', ...post },
        ],
      },
      {
        title: 'Tickets',
        line: 'Three tiers, each with its own icon: the macaw for Early Bird, shutter shades for Regular and the iPhone for OG. Line-up, venue and price breakdown on every ticket, with a numbered control stub.',
        layout: 'spread',
        images: [
          {
            src: '/work/back-to-2k16-tickets-set.jpg',
            alt: 'The Regular, OG and Early Bird tickets laid out diagonally with their stubs',
            caption: 'The three tiers side by side',
            width: 1600,
            height: 1280,
          },
          { src: '/work/back-to-2k16-ticket-early-bird.jpg', alt: 'Early Bird ticket with a blue macaw, SRD 400', caption: 'Early Bird · SRD 400', width: 2000, height: 1334 },
          { src: '/work/back-to-2k16-ticket-regular.jpg', alt: 'Regular ticket with pink shutter shades and a cap, SRD 500', caption: 'Regular · SRD 500', width: 1600, height: 1068 },
          { src: '/work/back-to-2k16-ticket-og.jpg', alt: 'OG ticket with an iPhone and earbuds, SRD 750', caption: 'OG · SRD 750', width: 1600, height: 1068 },
        ],
      },
      {
        title: 'Merch',
        line: 'The event T-shirt: the logo and #SWAG on the front, every sponsor on the back.',
        layout: 'spread',
        images: [
          {
            src: '/work/back-to-2k16-tshirt.jpg',
            alt: 'Magenta Back to 2K16 T-shirt, front with #SWAG and back with a wall of sponsor logos',
            caption: 'Front and back',
            width: 1800,
            height: 1800,
          },
        ],
      },
    ],
  },
  {
    slug: 'bhaggoes-car-palace',
    index: '02',
    name: 'Bhaggoes Car Palace',
    type: 'Dealer website',
    discipline: 'web',
    presentation: 'website',
    status: 'published',
    origin: 'client',
    featured: true,
    tagline: 'A car dealer with its whole stock online.',
    tone: { bg: '#1146c2', fg: '#ffffff', dark: true },
    contribution: 'Design and development of the website.',
    client: 'Bhaggoes Car Palace',
    summary:
      'Website for a car dealer in Suriname, with searchable stock and a direct line to WhatsApp.',
    intro:
      'Bhaggoes Car Palace sells cars from two locations in Suriname. The website puts the stock first: visitors search by make, model, price and year, see the photos and prices for each car, and ask their question straight on WhatsApp.',
    url: 'https://www.bhaggoescarpalace.com/',
    host: 'bhaggoescarpalace.com',
    stack: 'Next.js',
    seo: {
      title: 'Bhaggoes Car Palace — car dealer website',
      description: 'Website for Bhaggoes Car Palace, a car dealer in Suriname: searchable stock, a page for every car and direct contact on WhatsApp.',
    },
    features: [
      'Search and filter stock by make, model, price, year, body type, fuel and transmission',
      'A page for every car with photo gallery, specifications and prices',
      'Save cars as favourites, on your own device',
      'Financing and trade-in explained on their own page',
      'WhatsApp, phone and directions to both locations',
    ],
    cover: {
      src: '/work/bhaggoes-home.jpg',
      alt: 'Bhaggoes Car Palace home page with a stock search bar',
      ...desktopHd,
    },
    gallery: [
      {
        src: '/work/bhaggoes-inventory.jpg',
        alt: 'Bhaggoes Car Palace stock overview with filters',
        caption: 'The stock, with filters for make, price, year and more',
        ...desktopHd,
      },
      {
        src: '/work/bhaggoes-car.jpg',
        alt: 'Car detail page with photo gallery, prices and WhatsApp button',
        caption: 'A page for every car, with gallery, prices and direct contact',
        ...desktopHd,
      },
      {
        src: '/work/bhaggoes-financing.jpg',
        alt: 'Bhaggoes Car Palace financing page',
        caption: 'Financing and trade-in on their own page',
        ...desktopHd,
      },
    ],
    mobile: {
      src: '/work/bhaggoes-mobile.jpg',
      alt: 'Bhaggoes Car Palace on a phone',
      ...phoneHd,
    },
  },
  {
    slug: 'shop-nextx',
    index: '04',
    name: 'Shop NextX',
    type: 'Webshop',
    discipline: 'web',
    presentation: 'website',
    status: 'published',
    origin: 'studio',
    featured: true,
    tagline: 'Our own webshop. Orders go through WhatsApp.',
    tone: { bg: '#e4dfd5', fg: '#0e0d0c', dark: false },
    contribution: 'Design and development of our own webshop.',
    relation: 'Our own product',
    summary:
      'Our own webshop for in-ear monitors, audio accessories and watches. The cart sends the order on to WhatsApp.',
    intro:
      'Shop NextX is our own product: a webshop for in-ear monitors, earbuds, accessories and watches in Paramaribo. In 2026 the store got a new front end in the NextX house style, with large product photos and orange campaign banners. Visitors build a cart, pick a pickup date and send the order to WhatsApp with one button. An order is only final once price and stock are confirmed.',
    url: 'https://www.shop-nextx.com/',
    host: 'shop-nextx.com',
    stack: 'Next.js',
    year: 2026,
    seo: {
      title: 'Shop NextX — webshop in Suriname',
      description: 'Our own webshop in Paramaribo for in-ear monitors, audio accessories and watches, with prices in SRD and orders sent through WhatsApp.',
    },
    features: [
      'Catalogue with categories, brand and price filters, and sorting',
      'Search by product or brand',
      'Prices in SRD, with an indicative amount in USD on the product page',
      'Stock per product; sold-out items are marked and can be filtered out',
      'A cart that stays saved on the device',
      'Orders with pickup location and date, sent through WhatsApp',
      'Request a quote for any product',
    ],
    cover: {
      src: '/work/shop-nextx-home.jpg',
      alt: 'Shop NextX home page with an orange KZ EDX Pro banner and two more in-ear monitors',
      ...desktopHd,
    },
    gallery: [
      {
        src: '/work/shop-nextx-campaign.jpg',
        alt: 'Orange campaign banner on the Shop NextX home page: a man wearing the KZ EDX Pro',
        caption: 'Campaign banner for the KZ EDX Pro on the home page',
        ...desktopHd,
      },
      {
        src: '/work/shop-nextx-catalogue.jpg',
        alt: 'Shop NextX product overview with brand and price filters and sorting',
        caption: 'The catalogue, with brand and price filters, sorting and an in-stock switch',
        ...desktopHd,
      },
      {
        src: '/work/shop-nextx-product.jpg',
        alt: 'Product page for an in-ear monitor with price in SRD and USD',
        caption: 'Product page with the price in SRD and an indicative amount in USD',
        ...desktopHd,
      },
      {
        src: '/work/shop-nextx-cart.jpg',
        alt: 'Shop NextX cart with pickup location, pickup date and a send-to-WhatsApp button',
        caption: 'The cart gets the order ready for WhatsApp',
        ...desktopHd,
      },
    ],
    mobile: {
      src: '/work/shop-nextx-mobile.jpg',
      alt: 'Shop NextX on a phone',
      ...phoneHd,
    },
  },
  {
    slug: 'indef-design',
    index: '06',
    name: 'inDEF Design',
    type: 'Business website',
    discipline: 'web',
    presentation: 'website',
    status: 'published',
    origin: 'client',
    tagline: 'Architecture and construction, calmly presented.',
    tone: { bg: '#131c2b', fg: '#f3efe6', dark: true },
    contribution:
      'Website design and development for inDEF Design & Construction.',
    client: 'inDEF Design & Construction',
    summary:
      'Website for an architecture and construction firm, with its specialisms and projects.',
    intro:
      'inDEF Design & Construction works in architecture, construction, project management and consulting. The site is built calmly: a large opening photo, the four specialisms and then the work.',
    url: 'https://www.indefdesign.com/',
    host: 'indefdesign.com',
    stack: 'Next.js',
    seo: {
      title: 'inDEF Design — construction firm website',
      description: 'Website for inDEF Design & Construction, an architecture and construction firm, with its four specialisms and projects.',
    },
    features: [
      'Full-width opening image',
      'Four specialisms in one overview',
      'Projects with their own image and category',
      'Enquiry button in the navigation',
    ],
    cover: {
      src: '/work/indef-hero.jpg',
      alt: 'Indef Design home page with a house in the evening',
      ...desktopHd,
    },
    gallery: [
      {
        src: '/work/indef-projects.jpg',
        alt: 'Project overview on the Indef Design site',
        ...desktopHd,
      },
      {
        src: '/work/indef-services.jpg',
        alt: 'Overview of the four Indef Design specialisms',
        ...desktopHd,
      },
    ],
    mobile: {
      src: '/work/indef-mobile.jpg',
      alt: 'Indef Design on a phone',
      ...phoneHd,
    },
  },
], socialProjects).sort((a, b) => a.index.localeCompare(b.index))

/** Only published work reaches routes, overviews and the sitemap. */
export function publishedProjects(catalog: readonly Project[]) {
  return catalog.filter((project) => project.status === 'published')
}
export const projects = publishedProjects(projectCatalog)
export const featuredProjects = projects.filter((project) => project.featured)

/** The posts of published design work, each linked to its project: for poster strips. */
/** Brands take turns, four posts each, so the strip shows the range of the work. */
const postsPerProject = projects
  .filter((project) => project.fan?.length)
  .map((project) =>
    (project.sets ?? [])
      .filter((set) => set.layout === 'posters')
      .flatMap((set) => set.images.map((image) => ({ image, href: `/portfolio/${project.slug}`, project: project.name })))
      .slice(0, 4),
  )
export const designPosts = Array.from({ length: 4 }, (_, i) => postsPerProject.flatMap((posts) => posts[i] ?? [])).flat()

export function findProject(slug: string) {
  return projects.find((project) => project.slug === slug)
}

