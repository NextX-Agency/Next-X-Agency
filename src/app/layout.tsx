import type { Metadata, Viewport } from 'next'
import { Archivo, IBM_Plex_Mono, Inter, Lora, Oswald, Playfair_Display } from 'next/font/google'
import localFont from 'next/font/local'
import './globals.css'
import { site } from '@/content/site'
import { formatPrice, serviceCategories } from '@/content/services'
import { JsonLd } from '@/components/JsonLd'
import { socialImage } from '@/lib/seo'

// One family for everything. The width axis lets display type go wide and
// heavy like the wordmark, while running text stays at normal width.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
})

// The brand text face from the NextX type sheet. Titles keep Archivo, wide and
// heavy, until Eurostile Extended (the brand title face) has a web licence.
const alteHaas = localFont({
  src: [
    { path: './fonts/AlteHaasGroteskRegular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/AlteHaasGroteskBold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-alte',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
})

// Faces for the prototypes under /examples, so each made-up business reads as
// its own brand. preload is off: they cost nothing on the NextX pages.
const oswald = Oswald({
  subsets: ['latin'],
  variable: '--font-demo-industrial',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: false,
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-demo-editorial',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  preload: false,
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-demo-product',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: false,
})

const lora = Lora({
  subsets: ['latin'],
  variable: '--font-demo-warm',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: false,
})

// Search results cut a description at about 155 characters.
const description =
  'NextX is a creative agency in Paramaribo, Suriname: graphic design, marketing, websites and webshops, and custom software from one studio.'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'NextX Agency · Design, marketing and websites from Suriname',
    template: '%s — NextX Agency',
  },
  description,
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  icons: {
    icon: [
      { url: '/favicon-32-v5.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: { url: '/apple-touch-icon-v5.png', sizes: '180x180', type: 'image/png' },
  },
  openGraph: {
    title: 'NextX Agency · Design, marketing and websites from Suriname',
    description,
    url: site.url,
    siteName: site.name,
    type: 'website',
    locale: 'en_US',
    images: [socialImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NextX Agency · Design, marketing and websites from Suriname',
    description,
    images: [socialImage.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  alternates: { canonical: '/' },
}

export const viewport: Viewport = {
  themeColor: '#0e0d0c',
}

const organizationId = `${site.url}/#organization`

const organization = {
  '@type': 'ProfessionalService',
  '@id': organizationId,
  name: site.name,
  description,
  url: site.url,
  logo: `${site.url}/brand/nextx-logo-black.png`,
  image: `${site.url}${socialImage.url}`,
  email: site.email,
  telephone: site.phone.e164,
  address: {
    '@type': 'PostalAddress',
    addressLocality: site.location.city,
    addressCountry: site.location.countryCode,
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: site.location.lat,
    longitude: site.location.lng,
  },
  areaServed: { '@type': 'Country', name: site.location.country },
  knowsAbout: ['Graphic design', 'Branding', 'Marketing', 'Social media marketing', 'Event campaigns', 'Web design', 'Web development', 'E-commerce', 'Custom software'],
  inLanguage: 'en',
  sameAs: [site.sisterSite.href],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Services',
    itemListElement: serviceCategories.map((category) => ({
      '@type': 'OfferCatalog',
      name: category.title,
      itemListElement: category.services.map((service) => ({
        '@type': 'Offer',
        ...(typeof service.price === 'object' && 'amount' in service.price
          ? {
              price: service.price.amount,
              priceCurrency: 'USD',
              priceSpecification: {
                '@type': 'PriceSpecification',
                price: service.price.amount,
                priceCurrency: 'USD',
                ...(service.price.unit ? { unitText: service.price.unit } : {}),
              },
            }
          : {}),
        itemOffered: {
          '@type': 'Service',
          name: service.name,
          description: `${service.summary} (${formatPrice(service.price)})`,
        },
      })),
    })),
  },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    organization,
    {
      '@type': 'WebSite',
      '@id': `${site.url}/#website`,
      url: site.url,
      name: site.name,
      inLanguage: 'en',
      publisher: { '@id': organizationId },
    },
  ],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${alteHaas.variable} ${plexMono.variable} ${oswald.variable} ${playfair.variable} ${inter.variable} ${lora.variable}`}
    >
      <body>
        {/* Without JavaScript the entrance animation never runs, so show everything. */}
        <noscript><style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style></noscript>
        <JsonLd data={jsonLd} />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
