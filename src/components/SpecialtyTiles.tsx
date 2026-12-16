import Image from 'next/image'
import Link from 'next/link'
import { specialties } from '@/content/disciplines'
import { Arrow } from '@/components/Arrow'
import { Reveal } from '@/components/Reveal'
import { BrowserFrame } from '@/components/work/DeviceFrames'
import { PosterFan } from '@/components/work/PosterFan'
import { pickMiddle } from '@/components/work/ProjectShowcase'
import { designPosts, projects } from '@/content/projects'
import { SocialPost } from '@/components/work/SocialPost'

/** Posts from the first published design project; the NextX identity until there is one. */
const designProject = projects.find((project) => project.discipline === 'branding-design' && project.fan?.length)
const designFan = designProject?.fan

type Tone = { bg: string; fg: string }
const tones: Record<string, Tone> = {
  'branding-design': { bg: 'var(--orange)', fg: 'var(--ink)' },
  marketing: { bg: 'var(--ink-3)', fg: 'var(--paper)' },
  web: { bg: 'var(--ink)', fg: 'var(--paper)' },
  software: { bg: 'var(--paper-2)', fg: 'var(--ink)' },
}

/** Each tile is illustrated with something that exists: real campaign posts and two live projects. */
function Visual({ id }: { id: string }) {
  if (id === 'branding-design' && designFan)
    return <PosterFan images={pickMiddle(designFan, 3)} className="nx-tile-fan" sizes="(min-width: 64rem) 14vw, (min-width: 40rem) 22vw, 42vw" />
  if (id === 'branding-design')
    return (
      <>
        <span className="nx-tile-brand-a"><Image src="/brand/nextx-logo-colored.png" alt="" width={1745} height={749} sizes="16rem" className="h-auto w-full" /></span>
        <span className="nx-tile-brand-b"><Image src="/brand/nextx-logo-black.png" alt="" width={1745} height={749} sizes="16rem" className="h-auto w-full" /></span>
      </>
    )
  // Posts from the wall that the design fan does not already show.
  const feed = designPosts.map((post) => post.image).filter((image) => !designFan?.some((piece) => piece.src === image.src))
  if (id === 'marketing' && feed.length >= 2)
    return (
      <>
        <SocialPost image={feed[0]} className="nx-tile-post nx-tile-post-a" sizes="(min-width: 64rem) 12vw, 40vw" />
        <SocialPost image={feed[feed.length - 1]} className="nx-tile-post nx-tile-post-b" sizes="(min-width: 64rem) 13vw, 44vw" />
      </>
    )
  if (id === 'web')
    return (
      <BrowserFrame label="bhaggoescarpalace.com" className="nx-tile-browser">
        <Image src="/work/bhaggoes-home.jpg" alt="" fill sizes="(min-width: 48rem) 42vw, 120vw" className="object-cover object-left-top" />
      </BrowserFrame>
    )
  return (
    <>
      <span className="nx-tile-shot nx-tile-shot-a"><Image src="/work/bhaggoes-stock.jpg" alt="" fill sizes="(min-width: 48rem) 22vw, 60vw" className="object-cover object-left-top" /></span>
      <span className="nx-tile-shot nx-tile-shot-b"><Image src="/work/shop-nextx-order.jpg" alt="" fill sizes="(min-width: 48rem) 15vw, 44vw" className="object-cover object-top" /></span>
    </>
  )
}

/** The four specialties as large visual tiles. `base` turns them into in-page anchors on /services. */
export function SpecialtyTiles({ base = '/services' }: { base?: string }) {
  return (
    <div className="nx-tiles">
      {specialties.map((specialty, i) => {
        // The design tile takes the colours of the work it shows, so the posts sit on their own backdrop.
        const tone = specialty.id === 'branding-design' && designProject ? designProject.tone : tones[specialty.id]
        return (
          <Reveal key={specialty.id} delay={i * 0.08}>
          <Link
            href={`${base}#${specialty.id}`}
            className="nx-tile"
            style={{ '--tile-bg': tone.bg, '--tile-fg': tone.fg, ...('glow' in tone && tone.glow ? { '--tile-glow': tone.glow } : {}) } as React.CSSProperties}
          >
            <span className="nx-tile-visual" aria-hidden="true"><Visual id={specialty.id} /></span>
            <span className="nx-tile-copy">
              <span>
                <span className="nx-tile-word">{specialty.word}</span>
                <span className="nx-tile-line">{specialty.line}</span>
              </span>
              <span className="nx-tile-go"><Arrow /></span>
            </span>
          </Link>
          </Reveal>
        )
      })}
    </div>
  )
}
