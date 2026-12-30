import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { navigation } from '@/content/site'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { Arrow } from '@/components/Arrow'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
  // A missing page has no address of its own: drop the home canonical it would inherit.
  alternates: {},
}

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" data-theme="dark" className="flex min-h-[80svh] flex-col justify-end">
        <div className="wrap nx-page-hero grid-12 gap-y-12">
          <div className="col-span-4 md:col-span-7">
            <h1 className="t-display max-w-[10ch]">This page does not exist<span className="text-accent">.</span></h1>
            <p className="t-lead max-w-[38ch]">The link is out of date or the address has a typo.</p>
            <Image src="/paper/ball.webp" alt="" width={1200} height={800} priority sizes="(min-width: 48rem) 34vw, 70vw" className="nx-ball mt-8 h-auto w-[min(70%,26rem)]" />
          </div>
          <nav aria-label="Go to" className="col-span-4 self-end md:col-span-4 md:col-start-9">
            <ul>
              {[{ href: '/', label: 'Home' }, ...navigation].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="group flex min-h-11 items-center justify-between py-2.5">
                    <span className="t-h3">{item.label}</span>
                    <Arrow />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
