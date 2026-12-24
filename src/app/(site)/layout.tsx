import { MotionConfig } from 'framer-motion'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { ScrollToTop } from '@/components/ScrollToTop'
import { projects } from '@/content/projects'

// Every page here opens on a dark section except the projects whose colour is light.
const darkPaths = [
  '/',
  '/services',
  '/projects',
  '/examples',
  '/blog',
  '/about',
  '/contact',
  ...projects.filter((project) => project.tone.dark).map((project) => `/portfolio/${project.slug}`),
]

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader darkPaths={darkPaths} />
      <main id="main">{children}</main>
      <SiteFooter />
      <ScrollToTop />
    </MotionConfig>
  )
}
