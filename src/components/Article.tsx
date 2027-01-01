import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleContents, CopyLink } from '@/components/ArticleTools'
import { JsonLd } from '@/components/JsonLd'
import { PostCard } from '@/components/PostCard'
import { site } from '@/content/site'
import { assetUrl, blogPath, findTranslation, formatDate, getPost, getPosts, postPath, readingMinutes, renderBody, topicOf, withAnchors, type Language } from '@/lib/blog'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'

/** The Dutch service page for each topic; the English one is a part of /services. */
const dutchService: Record<string, string> = {
  'branding-design': '/nl/logo-laten-maken-suriname',
  marketing: '/nl/social-media-marketing-suriname',
  web: '/nl/website-laten-maken-suriname',
  software: '/nl/software-laten-maken-suriname',
}

const words = {
  en: {
    crumbs: [{ name: 'Blog', path: '/blog' }],
    minutes: 'min read',
    translation: 'Lees dit in het Nederlands',
    contents: 'In this article',
    service: (topic: string) => `/services#${topic}`,
    services: 'Prices and services',
    share: 'Share on WhatsApp',
    copy: { idle: 'Copy link', done: 'Link copied', failed: 'Copying failed' },
    next: 'Read next',
  },
  nl: {
    crumbs: [{ name: 'Nederlands', path: '/nl' }, { name: 'Blog', path: '/nl/blog' }],
    minutes: 'min lezen',
    translation: 'Read this in English',
    contents: 'In dit artikel',
    service: (topic: string) => dutchService[topic] ?? '/nl',
    services: 'Prijzen en diensten',
    share: 'Deel op WhatsApp',
    copy: { idle: 'Kopieer link', done: 'Link gekopieerd', failed: 'Kopiëren mislukt' },
    next: 'Lees verder',
  },
}

export async function articleMetadata(slug: string, language: Language): Promise<Metadata> {
  const [post, posts] = await Promise.all([getPost(slug, language), getPosts()])
  if (!post) return {}
  const translation = findTranslation(post, posts)
  const base = pageMetadata({
    title: post.seo_title || post.title,
    description: post.excerpt,
    path: postPath(post),
    locale: language === 'nl' ? 'nl_NL' : 'en_US',
    ...(translation ? { languages: { [language]: postPath(post), [translation.language]: postPath(translation) } } : {}),
    // Social networks refuse very large files, so they get the optimized copy.
    ...(post.cover ? { image: { url: `${site.url}/_next/image?url=${encodeURIComponent(assetUrl(post.cover.id))}&w=1200&q=75`, width: 1200, height: Math.round((1200 * (post.cover.height ?? 1000)) / (post.cover.width ?? 1600)), alt: post.cover_alt ?? '' } } : {}),
  })
  return { ...base, openGraph: { ...base.openGraph, type: 'article', publishedTime: post.published_at, modifiedTime: post.date_updated ?? post.published_at } }
}

/** One blog article, in the language of the page it is on. */
export async function Article({ slug, language }: { slug: string; language: Language }) {
  const [post, posts] = await Promise.all([getPost(slug, language), getPosts()])
  if (!post) notFound()
  const t = words[language]
  const translation = findTranslation(post, posts)
  const others = posts.filter((item) => item.language === language && item.slug !== slug).slice(0, 3)
  const topic = topicOf(post)
  const { html, headings } = withAnchors(renderBody(post.body))
  const url = `${site.url}${postPath(post)}`
  const organization = { '@id': `${site.url}/#organization` }

  return (
    <article lang={post.language} data-topic={topic?.id} className="nx-article">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.published_at,
          dateModified: post.date_updated ?? post.published_at,
          inLanguage: post.language,
          mainEntityOfPage: url,
          ...(post.cover ? { image: assetUrl(post.cover.id) } : {}),
          author: organization,
          publisher: organization,
        }}
      />
      <JsonLd data={breadcrumbLd([...t.crumbs, { name: post.title, path: postPath(post) }])} />

      <header data-theme="light" className="nx-article-hero">
        <div className="wrap nx-page-hero nx-article-head">
          <h1 className="t-h1 max-w-[15ch]">{post.title}</h1>
          <div>
            <p className="t-lead">{post.excerpt}</p>
            <p className="mt-5 text-[0.9375rem] font-semibold">
              <Link href={blogPath(post.language)} className="link-line">Blog</Link>{topic && ` / ${topic.word}`}
              <br />
              <time dateTime={post.published_at}>{formatDate(post.published_at, post.language)}</time>, {readingMinutes(html)} {t.minutes}
              {translation && <><br /><Link href={postPath(translation)} hrefLang={translation.language} lang={translation.language} className="link-line">{t.translation}</Link></>}
            </p>
          </div>
        </div>
      </header>

      {post.cover && (
        <div className="nx-article-cover">
          <div className="wrap">
            <Image src={assetUrl(post.cover.id)} alt={post.cover_alt ?? ''} width={post.cover.width ?? 1600} height={post.cover.height ?? 1000} priority sizes="(min-width: 90rem) 84rem, 100vw" />
          </div>
        </div>
      )}

      <div className="wrap nx-article-body">
        {headings.length > 1 ? <ArticleContents headings={headings} label={t.contents} /> : <span className="hidden lg:block" />}
        <div>
          <div className="nx-prose" dangerouslySetInnerHTML={{ __html: html }} />
          <div className="nx-article-end">
            {topic && <Link href={t.service(topic.id)} className="btn btn-primary">{t.services}</Link>}
            <a href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">{t.share}</a>
            <CopyLink url={url} labels={t.copy} />
          </div>
        </div>
      </div>

      {others.length > 0 && (
        <section className="wrap pb-[var(--section)]" aria-labelledby="more-title">
          <h2 id="more-title" className="t-h2 mb-8">{t.next}</h2>
          <div className="nx-story-wall">{others.map((item) => <div key={item.slug}><PostCard post={item} /></div>)}</div>
        </section>
      )}
    </article>
  )
}
