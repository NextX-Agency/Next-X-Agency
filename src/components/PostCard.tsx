import Image from 'next/image'
import Link from 'next/link'
import { assetUrl, formatDate, postPath, topicOf, type PostSummary } from '@/lib/blog'
import { cn } from '@/lib/utils'

/** A blog post as a poster in its topic colour. `lead` is the newest post, at the top of the blog. */
export function PostCard({ post, lead = false }: { post: PostSummary; lead?: boolean }) {
  const topic = topicOf(post)
  return (
    <article data-topic={topic?.id} className={cn('nx-story', lead && 'nx-story-lead', !post.cover && 'nx-story-plain')}>
      <div className="nx-story-in">
        {post.cover && (
          <div className="nx-story-media">
            <Image src={assetUrl(post.cover.id)} alt="" fill priority={lead} sizes={lead ? '(min-width: 64rem) 55vw, 100vw' : '(min-width: 64rem) 45vw, 100vw'} />
          </div>
        )}
        <div className="nx-story-copy">
          <h2 className="nx-story-title"><Link href={postPath(post)}>{post.title}</Link></h2>
          {lead && <p className="max-w-[36ch] text-[1.0625rem] leading-snug md:text-[1.1875rem]">{post.excerpt}</p>}
          <p className="nx-story-meta">
            {topic && <span>{topic.word}</span>}
            <time dateTime={post.published_at}>{formatDate(post.published_at, post.language)}</time>
          </p>
        </div>
      </div>
    </article>
  )
}
