import Script from 'next/script'
import { MotionConfig } from 'framer-motion'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { ScrollToTop } from '@/components/ScrollToTop'
import { projects } from '@/content/projects'
import { dutchPages, dutchPath } from '@/content/dutch-pages'

// Every page here opens on a dark section except the projects whose colour is light.
const darkPaths = [
  '/',
  '/services',
  '/projects',
  '/examples',
  '/blog',
  '/about',
  '/contact',
  '/nl',
  '/nl/blog',
  ...dutchPages.map(dutchPath),
  ...projects.filter((project) => project.tone.dark).map((project) => `/portfolio/${project.slug}`),
]

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader darkPaths={darkPaths} />
      <main id="main">{children}</main>
      <SiteFooter />
      <ScrollToTop />
      {/* Nexa, the assistant in the corner. The chat lives in the shop's repository, shared by both sites. */}
      <Script src="https://www.shop-nextx.com/nexa.js" data-site="agency" strategy="lazyOnload" />
    </MotionConfig>
  )
}
