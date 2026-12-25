/**
 * Interactive concepts under /examples. The businesses are made up; the
 * interfaces are working prototypes of what a package delivers. They are
 * labelled as such everywhere so they are never mistaken for client work.
 */

import { site } from './site'

export type ExampleGroup = 'ecommerce' | 'websites' | 'saas' | 'branding'

/** Categories visitors filter by. Labels are what a client would call the work. */
export const exampleCategories: { id: ExampleGroup; label: string; line: string }[] = [
  { id: 'ecommerce', label: 'E-commerce', line: 'Webshops with a catalogue, filters and a cart.' },
  { id: 'websites', label: 'Websites', line: 'Business, restaurant and portfolio sites.' },
  { id: 'saas', label: 'SaaS & dashboards', line: 'Workspaces, panels and tools for daily use.' },
  { id: 'branding', label: 'Branding & UX', line: 'Brand worlds and design cases.' },
]

export type Example = {
  slug: string
  /** The fictional business the concept is built for. */
  business: string
  group: ExampleGroup
  /** Short type label shown on cards, e.g. "Webshop". */
  kind: string
  /** Service from the price list this example demonstrates. */
  serviceId: string
  summary: string
  image: string
  /** A concrete interaction visitors can try in this working concept. */
  demonstrates?: string
  /** Where in the demo each item from the service's `includes` can be seen. */
  seen?: Record<string, string>
}

export const examples: Example[] = [
  {
    slug: 'service-website',
    business: 'DentaCare Paramaribo',
    group: 'websites',
    kind: 'Service website',
    serviceId: 'service-website',
    summary: 'A dental practice with its own pages for treatments, the team and contact, and booking by free slot.',
    image: '/demo-previews/service-website-2026.webp',
    demonstrates: 'Pick a free slot and book it.',
    seen: {
      'Home, services, about and contact': '#/treatments',
      'Contact form': '#/contact',
    },
  },
  {
    slug: 'starter-webshop',
    business: 'Bloom Boutique',
    group: 'ecommerce',
    kind: 'Webshop',
    serviceId: 'starter-webshop',
    summary: 'A small clothing shop, from the first dress to an order paid by bank transfer.',
    image: '/demo-previews/starter-webshop-2026.webp',
    demonstrates: 'Add something to the bag and check out.',
    seen: {
      'Up to 25 products': '#shop',
      'Cart and checkout': '#order',
      'Payment by bank transfer': '#order',
    },
  },
  {
    slug: 'restaurant-menu-site',
    business: 'Warung Indah',
    group: 'websites',
    kind: 'Restaurant website',
    serviceId: 'restaurant-website',
    summary: 'A warung with its menu, opening hours, a map and a table in three choices.',
    image: '/demo-previews/restaurant-menu-site-2026.webp',
    demonstrates: 'See whether the kitchen is open, then book a table.',
    seen: {
      'Digital menu up to 50 dishes': '#menu',
      'Opening hours and map': '#find',
      'Booking link': '#book',
    },
  },
  {
    slug: 'business-card-site',
    business: 'KaderBouw NV',
    group: 'websites',
    kind: 'Business website',
    serviceId: 'one-page',
    summary: 'A builder on one page: finished work, how a job runs and a quote request.',
    image: '/demo-previews/business-card-site-2026.webp',
    demonstrates: 'Walk a house through its four phases.',
    seen: {
      'WhatsApp button': '#quote',
      'Contact form': '#quote',
    },
  },
  {
    slug: 'portfolio-website',
    business: 'Studio Vibe',
    group: 'websites',
    kind: 'Portfolio website',
    serviceId: 'portfolio-website',
    summary: 'A design studio where every project has its own page and its own colour.',
    image: '/demo-previews/portfolio-website-2026.webp',
    demonstrates: 'Open a project and click through to the next.',
    seen: {
      'Up to 20 projects': '#/work',
      'Project pages': '#/tropica',
      'About and contact': '#/studio',
    },
  },
  {
    slug: 'larger-webshop',
    business: 'TechMart SUR',
    group: 'ecommerce',
    kind: 'Large webshop',
    serviceId: 'large-webshop',
    summary: 'An electronics shop with search, filters, comparison and a customer account.',
    image: '/demo-previews/larger-webshop-2026.webp',
    demonstrates: 'Filter on what you need and compare two products.',
    seen: {
      'Up to 100 products': '#/shop',
      'Categories, filters and search': '#/shop',
      'Customer accounts and order status': '#/account',
    },
  },
  {
    slug: 'logo-branding',
    business: 'Savana Coffee',
    group: 'branding',
    kind: 'Brand identity',
    serviceId: 'logo',
    summary: 'The full identity of a coffee roaster: logo, colours, type, moodboard and mockups.',
    image: '/demo-previews/logo-branding-2026.webp',
    demonstrates: 'Try the logo on every colour and download it.',
    seen: {
      'One logo concept, as PNG and SVG': '#logo',
      'Brand identity document': '#colour',
      'Moodboard of what the brand signifies': '#mood',
      'Mockups': '#mockups',
    },
  },
  {
    slug: 'social-ads',
    business: 'Savana Coffee',
    group: 'branding',
    kind: 'Social media design',
    serviceId: 'monthly-design',
    summary: 'One month of design for a coffee roaster: eight ads, four flyers, a story and a profile.',
    image: '/demo-previews/social-ads-2026.webp',
    demonstrates: 'Switch the theme and watch the whole month change.',
    seen: {
      '8 social media ads per month (2 per week), story format optional': '#ads',
      '4 printable A4 flyers': '#flyers',
      '1 profile photo and cover of your choice': '#profile',
      'Theme of your choice': '#top',
    },
  },
  {
    slug: 'ux-ui-design',
    business: 'ShopPlaza',
    group: 'branding',
    kind: 'UX case',
    serviceId: 'ux-audit',
    summary: 'An audit of a webshop on the phone: five findings, what to do about them and the result.',
    image: '/demo-previews/ux-ui-design-2026.webp',
    demonstrates: 'Drag the line between the original and the proposal.',
    seen: {
      'Report as a PDF': '#findings',
      'Priority list': '#plan',
      'Follow-up call': '#call',
    },
  },
  {
    slug: 'seo',
    business: 'Warung Indah in Google',
    group: 'saas',
    kind: 'SEO dashboard',
    serviceId: 'seo-monthly',
    summary: 'What a restaurant sees every month: positions in Google, what to write next and what needs fixing.',
    image: '/demo-previews/seo-2026.webp',
    demonstrates: 'Rewrite the search result and see where Google cuts it off.',
    seen: {
      'Monthly report': '#report',
      'Keyword tracking': '#keywords',
      'Content suggestions': '#ideas',
      'Minimum 3 months': '#top',
    },
  },
  {
    slug: 'hosting',
    business: 'Hosting panel',
    group: 'saas',
    kind: 'Control panel',
    serviceId: 'hosting-basic',
    summary: 'Three websites in one panel: uptime, storage, bandwidth and seven days of backups.',
    image: '/demo-previews/hosting-2026.webp',
    demonstrates: 'Restore the website to yesterday.',
    seen: {
      '10 GB storage': '#usage',
      '100 GB bandwidth': '#usage',
      'SSL and daily backups': '#backups',
      'Uptime monitoring': '#uptime',
    },
  },
]

export function categoryLabel(group: ExampleGroup) {
  return exampleCategories.find((category) => category.id === group)?.label ?? group
}

/** The strongest working concepts lead the public showcase. All brands are fictional. */
export const featuredExamples = ['service-website', 'starter-webshop', 'restaurant-menu-site']
  .map((slug) => examples.find((example) => example.slug === slug))
  .filter((example): example is Example => Boolean(example))

export function findExample(slug: string) {
  return examples.find((example) => example.slug === slug)
}

/** Pre-filled WhatsApp text for "I want a website like this", so the request arrives with context. */
export function wantThisMessage(example: Pick<Example, 'slug' | 'business' | 'kind'>, origin: string = site.url) {
  const article = /^[aeiou]/i.test(example.kind) ? 'an' : 'a'
  return `Hi NextX! I want ${article} ${example.kind.toLowerCase()} like the "${example.business}" concept. ${origin}/examples/${example.slug}

My business: 
What I need: `
}
