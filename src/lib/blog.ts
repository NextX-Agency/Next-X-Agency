import { unstable_noStore } from 'next/cache'
import { getImageProps } from 'next/image'
import sanitizeHtml from 'sanitize-html'
import { specialties } from '@/content/disciplines'

/** Directus on the NextX VPS. Editors work here; visitors never do. */
export const cmsUrl = 'https://cms.nextxagency.com'

export type Language = 'en' | 'nl'

type Cover = { id: string; width: number | null; height: number | null }

export type PostSummary = {
  id: string
  slug: string
  language: Language
  /** On a Dutch post: the id of the English article it translates. */
  translation_of: string | null
  /** One of the four specialties; it picks the poster colour. */
  topic: string | null
  title: string
  excerpt: string
  cover: Cover | null
  cover_alt: string | null
  published_at: string
  date_updated: string | null
}

export type Post = PostSummary & { body: string; seo_title: string | null }

const summaryFields = 'id,slug,language,translation_of,topic,title,excerpt,cover.id,cover.width,cover.height,cover_alt,published_at,date_updated'

/**
 * A failed request throws, so Next keeps serving the last good page when the
 * VPS is down. Only during a build does it return nothing: a deploy must not
 * depend on the VPS, and the pages fill in within five minutes.
 */
async function readPosts<T>(params: Record<string, string>): Promise<T[]> {
  const token = process.env.CMS_TOKEN
  if (!token) return []
  const query = new URLSearchParams({
    // The CMS key can also read drafts, so this filter is what keeps them off the site.
    filter: JSON.stringify({ status: { _eq: 'published' }, published_at: { _lte: '$NOW' }, ...(params.slug ? { slug: { _eq: params.slug }, language: { _eq: params.language } } : {}) }),
    fields: params.fields,
    sort: '-published_at',
    limit: params.limit ?? '-1',
  })
  try {
    const response = await fetch(`${cmsUrl}/items/posts?${query}`, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) throw new Error(`The CMS answered ${response.status}`)
    return (await response.json()).data
  } catch (error) {
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw error
    console.warn('Blog posts are missing from this build:', error)
    // Without this the empty page is stored as a good one; now it is made again on the first visit.
    unstable_noStore()
    return []
  }
}

/** Every published post, in both languages. */
export const getPosts = () => readPosts<PostSummary>({ fields: summaryFields })

export async function getPost(slug: string, language: Language): Promise<Post | undefined> {
  return (await readPosts<Post>({ slug, language, fields: `${summaryFields},body,seo_title`, limit: '1' }))[0]
}

export const blogPath = (language: Language) => (language === 'nl' ? '/nl/blog' : '/blog')
export const postPath = (post: Pick<PostSummary, 'slug' | 'language'>) => `${blogPath(post.language)}/${post.slug}`

/** The same article in the other language, when that one is published too. */
export const findTranslation = (post: PostSummary, posts: PostSummary[]) =>
  posts.find((item) => item.language !== post.language && (item.id === post.translation_of || item.translation_of === post.id))

export const assetUrl = (id: string) => `${cmsUrl}/assets/${id}`

export function topicOf(post: Pick<PostSummary, 'topic'>) {
  return specialties.find((specialty) => specialty.id === post.topic)
}

export function formatDate(iso: string, language: Language = 'en') {
  return new Intl.DateTimeFormat(language === 'nl' ? 'nl-NL' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Paramaribo' }).format(new Date(iso))
}

/**
 * Editor HTML, reduced to the tags the site styles. This drops scripts and the
 * inline styles that come along when text is pasted from Word or Google Docs.
 */
export function renderBody(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ['h2', 'h3', 'p', 'br', 'strong', 'b', 'em', 'i', 'a', 'ul', 'ol', 'li', 'blockquote', 'img', 'figure', 'figcaption', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'hr'],
    allowedAttributes: { a: ['href', 'target', 'rel'], img: ['src', 'srcset', 'sizes', 'alt', 'width', 'height', 'loading', 'decoding'], th: ['colspan', 'rowspan', 'scope'], td: ['colspan', 'rowspan'] },
    transformTags: {
      // The page title is the only h1.
      h1: 'h2',
      a: (tagName, attribs) => ({ tagName, attribs: { href: attribs.href ?? '', ...(attribs.target === '_blank' ? { target: '_blank', rel: 'noopener noreferrer' } : {}) } }),
      // Pictures go through the same optimizer as the rest of the site.
      img: (tagName, attribs): sanitizeHtml.Tag => {
        const id = attribs.src?.startsWith(`${cmsUrl}/assets/`) && attribs.src.match(/\/assets\/([0-9a-f-]{36})/)?.[1]
        if (!id) return { tagName, attribs: {} }
        const { props } = getImageProps({ src: assetUrl(id), alt: attribs.alt ?? '', width: Number(attribs.width) || 1600, height: Number(attribs.height) || 1000, sizes: '(min-width: 48rem) 44rem, 100vw' })
        return { tagName, attribs: { src: props.src, srcset: props.srcSet ?? '', sizes: props.sizes ?? '', alt: props.alt, width: String(props.width), height: String(props.height), loading: 'lazy', decoding: 'async' } }
      },
    },
    exclusiveFilter: (frame) => (frame.tag === 'img' && !frame.attribs.src) || (frame.tag === 'p' && !frame.text.trim() && !frame.mediaChildren.length),
  })
}

/** Gives every h2 an anchor and lists them for the contents beside the article. */
export function withAnchors(html: string) {
  const headings: { id: string; text: string }[] = []
  const anchored = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim()
    const slug = text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'part'
    const id = headings.some((heading) => heading.id === slug) ? `${slug}-${headings.length}` : slug
    headings.push({ id, text })
    return `<h2 id="${id}">${inner}</h2>`
  })
  return { html: anchored, headings }
}

export function readingMinutes(html: string) {
  return Math.max(1, Math.round(html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 200))
}
