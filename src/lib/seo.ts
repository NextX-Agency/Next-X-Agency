import type { Metadata } from 'next'
import { site } from '@/content/site'

export const socialImage = {
  url: '/social/nextx-share-v10.png',
  width: 1200,
  height: 630,
  alt: 'NextX Agency: your business, noticed. The nextxagency.com website on a laptop.',
}

type Image = { url: string; width?: number; height?: number; alt?: string }

/**
 * Metadata for one page. A page that sets its own openGraph replaces the
 * layout's wholesale, so each page has to restate the URL, site name and
 * image here or social previews lose them.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = socialImage,
  ogTitle = `${title} — ${site.name}`,
  locale = 'en_US',
  languages,
}: {
  title: string
  description: string
  path: string
  image?: Image
  ogTitle?: string
  locale?: 'en_US' | 'nl_NL'
  /** Paths of the same page per language, for hreflang. */
  languages?: Record<string, string>
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path, languages },
    openGraph: { title: ogTitle, description, url: path, siteName: site.name, type: 'website', locale, images: [image] },
    twitter: { card: 'summary_large_image', title: ogTitle, description, images: [image.url] },
  }
}

/** schema.org BreadcrumbList; the first crumb is always the home page. */
export function breadcrumbLd(crumbs: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '' }, ...crumbs].map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${site.url}${crumb.path}`,
    })),
  }
}
