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

const desktop = { width: 1600, height: 1000 }
/** Feed posts in Instagram's 4:5. */
const post = { width: 1280, height: 1600 }
const phone = { width: 430, height: 932 }
/** Captures made at 1.5× and 2× for sharp device mockups. */
const desktopHd = { width: 2400, height: 1500 }
const phoneHd = { width: 860, height: 1864 }

export const projectCatalog: Project[] = [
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
    index: '03',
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
      'Our own webshop for in-ear monitors and audio accessories. The cart sends the order on to WhatsApp.',
    intro:
      'Shop NextX is our own product: a webshop for in-ear monitors, earbuds and accessories in Paramaribo. In 2026 the store got a new front end in the NextX house style, with large product photos and colour-coded categories. Visitors build a cart, pick a pickup date and send the order to WhatsApp with one button. An order is only final once price and stock are confirmed.',
    url: 'https://www.shop-nextx.com/',
    host: 'shop-nextx.com',
    stack: 'Next.js',
    year: 2026,
    features: [
      'Catalogue with categories, price filter and sorting',
      'Search by product or brand',
      'Prices in SRD with an indicative amount in USD',
      'Stock per product; sold-out items are marked and can be filtered out',
      'A cart that stays saved on the device',
      'Orders with pickup location and date, sent through WhatsApp',
      'Request a quote for any product',
    ],
    cover: {
      src: '/work/shop-nextx-home.jpg',
      alt: 'Shop NextX home page with three featured audio products in an orange frame',
      ...desktopHd,
    },
    gallery: [
      {
        src: '/work/shop-nextx-categories.jpg',
        alt: 'Three category tiles on the Shop NextX home page, in orange, black and sand',
        caption: 'Colour-coded categories, with product count and starting price',
        ...desktopHd,
      },
      {
        src: '/work/shop-nextx-catalogue.jpg',
        alt: 'Shop NextX product overview with price filter and sorting',
        caption: 'The catalogue, with price filter, sorting and stock status',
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
    index: '04',
    name: 'Indef Design',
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
    features: [
      'Full-width opening image',
      'Four specialisms in one overview',
      'Projects with their own image and category',
      'Enquiry button in the navigation',
    ],
    cover: {
      src: '/work/indef-hero.jpg',
      alt: 'Indef Design home page with a house in the evening',
      ...desktop,
    },
    gallery: [
      {
        src: '/work/indef-projects.jpg',
        alt: 'Project overview on the Indef Design site',
        ...desktop,
      },
      {
        src: '/work/indef-services.jpg',
        alt: 'Overview of the four Indef Design specialisms',
        ...desktop,
      },
    ],
    mobile: {
      src: '/work/indef-mobile.jpg',
      alt: 'Indef Design on a phone',
      ...phone,
    },
  },
]

/** Only published work reaches routes, overviews and the sitemap. */
export function publishedProjects(catalog: readonly Project[]) {
  return catalog.filter((project) => project.status === 'published')
}
export const projects = publishedProjects(projectCatalog)
export const featuredProjects = projects.filter((project) => project.featured)

/** The posts of published design work, each linked to its project: for poster strips. */
export const designPosts = projects
  .filter((project) => project.discipline === 'branding-design')
  .flatMap((project) =>
    (project.sets ?? [])
      .filter((set) => set.layout === 'posters')
      .flatMap((set) => set.images.map((image) => ({ image, href: `/portfolio/${project.slug}`, project: project.name }))),
  )

export function findProject(slug: string) {
  return projects.find((project) => project.slug === slug)
}
