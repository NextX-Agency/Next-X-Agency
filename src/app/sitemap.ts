import type { MetadataRoute } from 'next'
import { site } from '@/content/site'
import { projects } from '@/content/projects'
import { getPosts, postPath } from '@/lib/blog'
import { dutchPages, dutchPath } from '@/content/dutch-pages'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const page = (path: string, priority: number, changeFrequency: 'weekly' | 'monthly' = 'monthly') => ({
    url: `${site.url}${path}`,
    changeFrequency,
    priority,
  })

  const posts = await getPosts()

  return [
    page('', 1, 'weekly'),
    page('/services', 0.9, 'weekly'),
    page('/nl', 0.9),
    ...dutchPages.map((item) => page(dutchPath(item), 0.9)),
    page('/portfolio', 0.9),
    page('/projects', 0.9),
    ...projects.map((project) => page(`/portfolio/${project.slug}`, 0.7)),
    page('/examples', 0.8),
    page('/blog', 0.8, 'weekly'),
    // An empty overview is nothing to send Google to.
    ...(posts.some((post) => post.language === 'nl') ? [page('/nl/blog', 0.8, 'weekly')] : []),
    // Only posts have a known change date.
    ...posts.map((post) => ({ ...page(postPath(post), 0.7), lastModified: post.date_updated ?? post.published_at })),
    page('/about', 0.7),
    page('/contact', 0.8),
  ]
}
