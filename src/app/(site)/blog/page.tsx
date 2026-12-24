import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/JsonLd'
import { PostCard } from '@/components/PostCard'
import { Reveal } from '@/components/Reveal'
import { getPosts } from '@/lib/blog'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Blog: design, marketing and websites in Suriname',
  description: 'Practical articles from NextX Agency in Paramaribo about design, marketing, websites and software for businesses in Suriname.',
  path: '/blog',
})

export default async function BlogPage() {
  const [newest, ...older] = await getPosts()

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Blog', path: '/blog' }])} />
      <div data-theme="dark">
        <header className="wrap nx-page-hero">
          <h1 className="t-display">Blog<span className="text-accent">.</span></h1>
          <p className="t-lead max-w-[34ch] text-fg">Design, marketing and websites, explained for businesses in Suriname.</p>
        </header>
        <div className="wrap pb-[clamp(3rem,6vw,5rem)]">
          {newest ? (
            <PostCard post={newest} lead />
          ) : (
            <div className="nx-story" data-topic="web">
              <div className="nx-story-copy min-h-[24rem]">
                <h2 className="nx-story-title">The first article is on its way.</h2>
                <div className="mt-auto"><Link href="/projects" className="btn bg-ink text-paper">See our projects</Link></div>
              </div>
            </div>
          )}
        </div>
      </div>

      {older.length > 0 && (
        <section className="wrap py-[clamp(3rem,6vw,5rem)]" aria-label="Earlier articles">
          <div className="nx-story-wall">
            {older.map((post, i) => <Reveal key={post.slug} delay={(i % 3) * 0.08}><PostCard post={post} /></Reveal>)}
          </div>
        </section>
      )}
    </>
  )
}
