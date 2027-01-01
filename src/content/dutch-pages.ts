import { site } from './site'
import { standardHourlyRate } from './services'

/**
 * Dutch landing pages under /nl, one per service people in Suriname search for.
 * Prices are never written here: `service` points at the price list.
 */
export type DutchPage = {
  slug: string
  /** Short name for links and the breadcrumb. */
  label: string
  title: string
  description: string
  heading: string
  lead: string
  /** Service id sent along to the contact form. */
  contact: string
  offers: { service: string; name: string; summary: string; includes: string[] }[]
  /** Real projects shown on the page; the first one opens it. */
  projects: string[]
  includedTitle: string
  included: string[]
  questions: { q: string; a: string }[]
  /** Blog article that explains the prices. Publish it before you link it. */
  article?: { href: string; label: string }
}

const domain = 'Het domein registreer je zelf, of wij doen het tegen kostprijs plus $10. Hosting kost vanaf $20 per maand, met SSL en dagelijkse back-ups.'
const fixedPrice = 'Je krijgt de prijs voordat we beginnen, zodat je weet waar je aan toe bent.'

const websiteIncludes = [
  'Ontwerp in de stijl van je merk',
  'Werkt op telefoon, tablet en computer',
  'SSL en livegang op je eigen domein',
  'Jouw teksten en foto’s erin gezet',
  'Kleine aanpassingen tijdens het project',
  'Uitleg over het beheer bij de oplevering',
]

export const dutchPages: DutchPage[] = [
  {
    slug: 'website-laten-maken-suriname',
    label: 'Website laten maken',
    title: 'Website laten maken in Suriname',
    description: 'Laat je website maken door NextX Agency in Paramaribo. Eén pagina vanaf $295, een bedrijfswebsite vanaf $595 of per maand vanaf $50.',
    heading: 'Website laten maken in Suriname',
    lead: 'Een website die op elke telefoon werkt en klanten direct naar je WhatsApp brengt.',
    contact: 'web',
    article: { href: '/nl/blog/wat-kost-een-website-in-suriname', label: 'Wat betaal je in het hele eerste jaar?' },
    offers: [
      { service: 'one-page', name: 'One-page website', summary: 'Eén pagina met wie je bent, wat je doet en hoe klanten je bereiken.', includes: ['WhatsApp-knop', 'Contactformulier'] },
      { service: 'service-website', name: 'Bedrijfswebsite', summary: 'Aparte pagina’s voor je diensten, over ons en contact.', includes: ['Home, diensten, over ons en contact', 'Contactformulier'] },
      { service: 'restaurant-website', name: 'Restaurantwebsite', summary: 'Menu, openingstijden en locatie, met een link om te reserveren.', includes: ['Digitaal menu tot 50 gerechten', 'Openingstijden en kaart', 'Reserveringslink'] },
      { service: 'subscription-landing-page', name: 'Website per maand', summary: 'Eén pagina met ontwerp, bouw en onderhoud in een maandbedrag.', includes: ['Ontwerp en bouw', 'Onderhoud en herstel van fouten', '1 kleine aanpassing per maand'] },
    ],
    projects: ['bhaggoes-car-palace', 'indef-design'],
    includedTitle: 'Zit er altijd bij',
    included: websiteIncludes,
    questions: [
      { q: 'Wat kost een website in Suriname bij NextX?', a: `Een one-page website begint bij $295 en een bedrijfswebsite bij $595. Liever een maandbedrag? Dat kan vanaf $50 per maand. ${fixedPrice}` },
      { q: 'Zijn domein en hosting inbegrepen?', a: `Nee, die komen er los bij. ${domain}` },
      { q: 'Kan mijn website in twee talen?', a: 'Ja. Een tweede taal met een taalknop in het menu kost vanaf $175. De vertaling lever je zelf aan, of wij doen het tegen een meerprijs.' },
      { q: 'Wat als ik later iets wil veranderen?', a: `Aanpassingen na de livegang kosten $${standardHourlyRate} per uur. Met een maandabonnement zit een aantal aanpassingen al in de prijs.` },
    ],
  },
  {
    slug: 'webshop-laten-maken-suriname',
    label: 'Webshop laten maken',
    title: 'Webshop laten maken in Suriname',
    description: 'Verkoop online in Suriname met een eigen webshop. Winkelwagen, bankoverschrijving of bestellen via WhatsApp. Vanaf $950 bij NextX Agency.',
    heading: 'Webshop laten maken in Suriname',
    lead: 'Je producten online, met een winkelwagen en een manier van betalen die hier werkt.',
    contact: 'starter-webshop',
    article: { href: '/nl/blog/wat-kost-een-website-in-suriname', label: 'Wat betaal je in het hele eerste jaar?' },
    offers: [
      { service: 'starter-webshop', name: 'Starterswebshop', summary: 'Een eerste webshop voor een klein assortiment.', includes: ['Tot 25 producten', 'Winkelwagen en afrekenen', 'Betalen per bankoverschrijving', 'Uitleg over productbeheer'] },
      { service: 'large-webshop', name: 'Grotere webshop', summary: 'Een catalogus met categorieën, filters, zoeken en klantaccounts.', includes: ['Tot 100 producten', 'Categorieën, filters en zoeken', 'Klantaccounts en bestelstatus', 'Bankoverschrijving of je eigen betaalwijze'] },
    ],
    projects: ['shop-nextx', 'bhaggoes-car-palace'],
    includedTitle: 'Zit er altijd bij',
    included: websiteIncludes,
    questions: [
      { q: 'Hoe betalen klanten in mijn webshop?', a: 'Standaard per bankoverschrijving. In de grotere webshop kan ook je eigen betaalwijze. Onze eigen winkel, shop-nextx.com, stuurt de bestelling naar WhatsApp.' },
      { q: 'Hoeveel producten kan ik kwijt?', a: 'De starterswebshop gaat tot 25 producten, de grotere tot 100. Daarboven kost elk product $5, tot 250 producten. Heb je er meer, dan maken we een prijs op maat.' },
      { q: 'Kan ik zelf producten toevoegen?', a: 'Ja. Bij de oplevering leggen we uit hoe je producten, prijzen en foto’s beheert.' },
      { q: 'Zijn domein en hosting inbegrepen?', a: `Nee, die komen er los bij. ${domain}` },
    ],
  },
  {
    slug: 'logo-laten-maken-suriname',
    label: 'Logo en grafisch ontwerp',
    title: 'Logo laten maken in Suriname',
    description: 'Logo, flyer of poster laten ontwerpen in Paramaribo. NextX Agency levert je logo als PNG en SVG, met een huisstijldocument en mockups.',
    heading: 'Logo laten maken in Suriname',
    lead: 'Een logo dat klopt op je gevel, je flyer en je Instagram.',
    contact: 'logo',
    article: { href: '/nl/blog/logo-en-website-laten-maken-suriname', label: 'Wat kosten een logo en website samen?' },
    offers: [
      { service: 'logo', name: 'Logo-ontwerp', summary: 'Eén logoconcept met huisstijldocument, moodboard en mockups.', includes: ['Logo als PNG en SVG', 'Tot 3 correctierondes', 'Huisstijldocument', 'Moodboard', 'Mockups'] },
      { service: 'flyer', name: 'Flyer of poster', summary: 'Drukklaar ontwerp in A4, A5 of een ander formaat.', includes: ['Twee correctierondes', 'Drukklare pdf'] },
      { service: 'event-campaign', name: 'Eventcampagne', summary: 'Aankondigingen, tickets, flyers en merchandise in één stijl.', includes: ['Eén stijl voor het hele event', 'Posts voor elke aankondiging', 'Drukklare tickets en flyers', 'Offerte voordat we beginnen'] },
    ],
    projects: ['back-to-2k16', 'seven-brands'],
    includedTitle: 'Dit ontwerpen we',
    included: ['Logo’s en huisstijlen', 'Flyers en posters', 'Social media posts', 'Eventcampagnes', 'Tickets', 'Merchandise'],
    questions: [
      { q: 'Welke bestanden krijg ik van mijn logo?', a: 'Je krijgt het logo als PNG en als SVG. Een SVG blijft scherp op elk formaat, van visitekaartje tot gevelbord.' },
      { q: 'Hoe vaak mag ik iets laten aanpassen?', a: 'Bij een logo zitten tot 3 correctierondes, bij een flyer of poster 2. Een extra ronde kost $65.' },
      { q: 'Drukken jullie ook?', a: 'We leveren een drukklare pdf waarmee je bij een drukkerij terechtkunt.' },
    ],
  },
  {
    slug: 'social-media-marketing-suriname',
    label: 'Social media en marketing',
    title: 'Social media marketing in Suriname',
    description: 'Marketingbureau in Paramaribo voor social media beheer, posts en campagnes. Losse advertentie $12.50, maandpakket $145.99. NextX Agency, Suriname.',
    heading: 'Social media marketing in Suriname',
    lead: 'Posts en campagnes in je eigen stijl, zodat jij je met je klanten kunt bezighouden.',
    contact: 'social-media-management',
    offers: [
      { service: 'social-post', name: 'Losse post of advertentie', summary: 'Eén ontwerp voor Instagram of Facebook.', includes: ['1080×1080 of 1080×1350', '2 correctierondes', 'Storyformaat voor $1.50 extra'] },
      { service: 'monthly-design', name: 'Maandpakket', summary: 'Elke maand nieuwe advertenties en drukwerk in dezelfde stijl.', includes: ['8 social media advertenties per maand', '4 printbare A4-flyers', '1 profielfoto en omslag', 'Thema naar keuze'] },
      { service: 'social-media-management', name: 'Social media beheer', summary: 'Je Instagram en Facebook gepland, ontworpen en geplaatst.', includes: ['Contentplan per maand', 'Posts in je eigen stijl', 'Teksten, planning en plaatsing', 'Maandelijkse terugblik'] },
      { service: 'campaign', name: 'Campagne', summary: 'Een opening, event of actie, van eerste teaser tot laatste herinnering.', includes: ['Idee en kernboodschap', 'Beeld voor feed, stories en print', 'Planning', 'Offerte voordat we beginnen'] },
    ],
    projects: ['mighty-racks', 'alegria'],
    includedTitle: 'Waarmee we helpen',
    included: ['Contentplanning', 'Ontwerp van posts en stories', 'Teksten bij je posts', 'Advertentiebeeld voor Facebook en Instagram', 'Foto’s en korte video’s', 'Campagnes voor events en openingen'],
    questions: [
      { q: 'Wat doet NextX als marketingbureau?', a: 'We maken contentplannen, posts en campagnes voor bedrijven in Suriname, en plaatsen ze als je dat wilt. Je website en drukwerk kunnen we in dezelfde stijl maken.' },
      { q: 'Wat kost social media beheer?', a: 'Dat hangt af van hoeveel je wilt plaatsen, dus we maken een offerte. Heb je alleen ontwerpen nodig, dan kost het maandpakket $145.99.' },
      { q: 'Plaatsen jullie de posts ook?', a: 'Bij social media beheer wel: we plannen, schrijven, ontwerpen en plaatsen. Bij losse posts en het maandpakket krijg je de ontwerpen en plaats je ze zelf.' },
      { q: 'Voor wie werken jullie al?', a: 'Onder andere voor Mighty Racks, Alegria, Amirah’s en Het Pannekoek & Poffertjes Café in Paramaribo.' },
    ],
  },
  {
    slug: 'software-laten-maken-suriname',
    label: 'Software op maat',
    title: 'Software laten maken in Suriname',
    description: 'Softwarebedrijf in Paramaribo voor webapps, dashboards en interne systemen op maat. Je krijgt de prijs voordat het werk begint. NextX Agency, Suriname.',
    heading: 'Software laten maken in Suriname',
    lead: 'Voor werk dat nu in Excel, op papier of in losse appjes zit.',
    contact: 'web-software',
    offers: [
      { service: 'web-software', name: 'Software op maat', summary: 'Een webapp, dashboard of intern systeem, gebouwd rond jouw manier van werken.', includes: ['Omvang en planning samen bepaald', 'Offerte voordat we beginnen'] },
      { service: 'ux-audit', name: 'UX-audit en advies', summary: 'We lopen je bestaande site of app na en geven aan wat eerst moet.', includes: ['Rapport als pdf', 'Lijst met prioriteiten', 'Gesprek over de uitkomst'] },
    ],
    projects: ['shop-nextx', 'bhaggoes-car-palace'],
    includedTitle: 'Dit bouwen we',
    included: ['Webapps', 'Dashboards en beheerpanelen', 'Interne systemen', 'Koppelingen tussen systemen'],
    questions: [
      { q: 'Wat voor softwarebedrijf is NextX?', a: 'We zijn een studio in Paramaribo die webapps, dashboards en interne systemen bouwt. Je hebt één aanspreekpunt, van het eerste gesprek tot de livegang.' },
      { q: 'Wat kost software op maat?', a: `Dat hangt af van wat het systeem moet doen. We bespreken eerst wat je nodig hebt. ${fixedPrice}` },
      { q: 'Is er hulp na de oplevering?', a: `Fouten herstellen we de eerste 14 dagen gratis. Daarna kost werk $${standardHourlyRate} per uur, of je kiest een SLA met snellere reactie vanaf $75 per maand.` },
    ],
  },
]

export const dutchPath = (page: DutchPage) => `/nl/${page.slug}`
export const findDutchPage = (slug: string) => dutchPages.find((page) => page.slug === slug)

/** The Dutch overview at /nl, the counterpart of /services. */
export const dutchHome = {
  title: 'Webdesign en marketing in Suriname',
  description: `NextX Agency in Paramaribo maakt websites, webshops, logo’s, social media en software voor bedrijven in Suriname. WhatsApp ${site.phone.display}.`,
}
