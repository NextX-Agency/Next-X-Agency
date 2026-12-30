/**
 * What NextX does. The four core specialties lead every overview, design and
 * marketing first; the
 * supporting disciplines stay available for enquiries but never get equal
 * billing. `word` is the one-word name used on tiles and big headings; `label`
 * is the sentence-case name shown in lists. `name` is the value the contact
 * form sends and validates, so it stays as it was for existing links. Ids double as anchors on /services and as ?service= values.
 */
export const disciplines = [
  {
    id: 'branding-design',
    index: '01',
    core: true,
    name: 'Graphic Design & Branding',
    label: 'Graphic design & branding',
    word: 'Design',
    line: 'Logos, campaigns and print',
    short: 'A recognisable brand, in every detail.',
    description: 'Graphic design that people stop scrolling for, from logos to full campaigns.',
    services: [
      'Logo and visual identity',
      'Social media and campaign visuals',
      'Event campaigns, tickets and merch',
      'Flyers, posters and print',
    ],
  },
  {
    id: 'marketing',
    index: '02',
    core: true,
    name: 'Marketing',
    label: 'Marketing & social media',
    word: 'Marketing',
    line: 'Social media, content and campaigns',
    short: 'Get your brand seen, and talked about.',
    description: 'Social media marketing that gets people talking and gets them to the door.',
    services: [
      'Social media management',
      'Content creation and campaign visuals',
      'Event and launch campaigns',
      'Ad creatives for Instagram and Facebook',
    ],
  },
  {
    id: 'web',
    index: '03',
    core: true,
    name: 'Webdesign & Development',
    label: 'Web design & development',
    word: 'Websites',
    line: 'Business sites and webshops',
    short: 'Websites and webshops that work.',
    description: 'Web design for businesses in Suriname, built by the same studio.',
    services: [
      'Business websites',
      'Webshops and ordering through WhatsApp',
      'Maintenance and further development',
    ],
  },
  {
    id: 'software',
    index: '04',
    core: true,
    name: 'Custom software',
    label: 'Custom software',
    word: 'Software',
    line: 'Web apps, dashboards and systems',
    short: 'Systems built around the way you work.',
    description: 'Custom software for work that does not fit an off-the-shelf package.',
    services: [
      'Web applications',
      'Dashboards and admin panels',
      'Internal systems and integrations',
    ],
  },
  {
    id: 'photography-media',
    index: '05',
    core: false,
    name: 'Photography & Media',
    label: 'Photography & media',
    word: 'Photography',
    line: 'Photo and video for your brand',
    short: 'Imagery for your brand or website.',
    description: 'Product and company imagery for a website, webshop or campaign.',
    services: [
      'Product and company photography',
      'Portraits and events',
      'Video and promotional media',
    ],
  },
] as const

export type Discipline = (typeof disciplines)[number]['id']

/** Design, marketing, web and software: the identity of the studio. */
export const specialties = disciplines.filter((discipline) => discipline.core)

/** Offered alongside a project, quoted per job. */
export const supportingDisciplines = disciplines.filter((discipline) => !discipline.core)
