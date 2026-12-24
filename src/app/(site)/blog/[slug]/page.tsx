import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/JsonLd'
import { ArticleContents, CopyLink } from '@/components/ArticleTools'
import { PostCard } from '@/components/PostCard'
import { site } from '@/content/site'
import { assetUrl, formatDate, getPost, getPosts, readingMinutes, renderBody, topicOf, withAnchors } from '@/lib/blog'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug)
  if (!post) return {}
  const base = pageMetadata({
    title: post.seo_title || post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    // Social networks refuse very large files, so they get the optimized copy.
    ...(post.cover ? { image: { url: `${site.url}/_next/image?url=${encodeURIComponent(assetUrl(post.cover.id))}&w=1200&q=75`, width: 1200, height: Math.round((1200 * (post.cover.height ?? 1000)) / (post.cover.width ?? 1600)), alt: post.cover_alt ?? '' } } : {}),
  })
  return { ...base, openGraph: { ...base.openGraph, type: 'article', publishedTime: post.published_at, modifiedTime: post.date_updated ?? post.published_at } }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const [post, posts] = await Promise.all([getPost(slug), getPosts()])
  if (!post) notFound()
  const others = posts.filter((item) => item.slug !== slug).slice(0, 3)
  const topic = topicOf(post)
  const { html, headings } = withAnchors(renderBody(post.body))
  const url = `${site.url}/blog/${post.slug}`
  const organization = { '@id': `${site.url}/#organization` }

  return (
    <article data-topic={topic?.id} className="nx-article">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.published_at,
          dateModified: post.date_updated ?? post.published_at,
          inLanguage: 'en',
          mainEntityOfPage: url,
          ...(post.cover ? { image: assetUrl(post.cover.id) } : {}),
          author: organization,
          publisher: organization,
        }}
      />
      <JsonLd data={breadcrumbLd([{ name: 'Blog', path: '/blog' }, { name: post.title, path: `/blog/${post.slug}` }])} />

      <header data-theme="light" className="nx-article-hero">
        <div className="wrap nx-page-hero nx-article-head">
          <h1 className="t-h1 max-w-[15ch]">{post.title}</h1>
          <div>
            <p className="t-lead">{post.excerpt}</p>
            <p className="mt-5 text-[0.9375rem] font-semibold">
              <Link href="/blog" className="link-line">Blog</Link>{topic && ` / ${topic.word}`}
              <br />
              <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>, {readingMinutes(html)} min read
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
        {headings.length > 1 ? <ArticleContents headings={headings} /> : <span className="hidden lg:block" />}
        <div>
          <div className="nx-prose" dangerouslySetInnerHTML={{ __html: html }} />
          <div className="nx-article-end">
            {topic && <Link href={`/services#${topic.id}`} className="btn btn-primary">Prices and services</Link>}
            <a href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">Share on WhatsApp</a>
            <CopyLink url={url} />
          </div>
        </div>
      </div>

      {others.length > 0 && (
        <section className="wrap pb-[var(--section)]" aria-labelledby="more-title">
          <h2 id="more-title" className="t-h2 mb-8">Read next</h2>
          <div className="nx-story-wall">{others.map((item) => <div key={item.slug}><PostCard post={item} /></div>)}</div>
        </section>
      )}
    </article>
  )
}
