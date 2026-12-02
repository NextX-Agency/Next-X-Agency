import Image from 'next/image'
import { Bookmark, Heart, MessageCircle, Send } from 'lucide-react'
import type { ProjectImage } from '@/content/projects'
import { cn } from '@/lib/utils'

/**
 * A post as it appears in a social feed: a header, the 4:5 image and the
 * action row. Drawn in CSS, like the device frames, so the post stays a plain
 * image file. No handle, likes or comments: those would be invented.
 */
export function SocialPost({ image, className, sizes = '20rem', alt = '' }: { image: ProjectImage; className?: string; sizes?: string; alt?: string }) {
  return (
    <span className={cn('nx-post', className)}>
      <span className="nx-post-head" aria-hidden="true"><i /><b /></span>
      <span className="nx-post-media">
        <Image src={image.src} alt={alt} fill sizes={sizes} className="object-cover" />
      </span>
      <span className="nx-post-actions" aria-hidden="true">
        <Heart className="nx-post-heart" />
        <MessageCircle />
        <Send />
        <Bookmark className="ml-auto" />
      </span>
    </span>
  )
}
