import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/JsonLd'
import { PaperPlay } from '@/components/PaperFold'
import { PostCard } from '@/components/PostCard'
import { Reveal } from '@/components/Reveal'
import { getPosts } from '@/lib/blog'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Blog over design en marketing in Suriname',
  description: 'Praktische artikelen van NextX Agency in Paramaribo over design, marketing, websites en software voor bedrijven in Suriname.',
  path: '/nl/blog',
  locale: 'nl_NL',
  languages: { en: '/blog', nl: '/nl/blog' },
})

export default async function DutchBlogPage() {
  const [newest, ...older] = (await getPosts()).filter((post) => post.language === 'nl')

  return (
    <div lang="nl">
      <JsonLd data={breadcrumbLd([{ name: 'Nederlands', path: '/nl' }, { name: 'Blog', path: '/nl/blog' }])} />
      <div data-theme="dark">
        <header className="wrap nx-page-hero">
          <h1 className="t-display">Blog<span className="text-accent">.</span></h1>
          <p className="t-lead max-w-[34ch] text-fg">Design, marketing en websites, uitgelegd voor bedrijven in Suriname.</p>
        </header>
        <div className="wrap pb-[clamp(3rem,6vw,5rem)]">
          {newest ? (
            <PostCard post={newest} lead />
          ) : (
            <div className="grid items-center gap-x-12 gap-y-8 md:grid-cols-[1fr_1.2fr]">
              <div>
                <h2 className="t-h2 max-w-[12ch]">Het eerste artikel komt eraan.</h2>
                <Link href="/projects" className="btn btn-primary mt-8">Bekijk ons werk</Link>
              </div>
              <PaperPlay frames={['flat', 'corners', 'point', 'half', 'plane']} />
            </div>
          )}
        </div>
      </div>

      {older.length > 0 && (
        <section className="wrap py-[clamp(3rem,6vw,5rem)]" aria-label="Eerdere artikelen">
          <div className="nx-story-wall">
            {older.map((post, i) => <Reveal key={post.slug} delay={(i % 3) * 0.08} tilt={i % 2 ? 2 : -2}><PostCard post={post} /></Reveal>)}
          </div>
        </section>
      )}
    </div>
  )
}
