import Image from 'next/image'
import Link from 'next/link'
import { ArrowOut } from '@/components/Arrow'
import { FooterCta } from '@/components/FooterCta'
import { mailHref, navigation, site, whatsappHref } from '@/content/site'
import { specialties } from '@/content/disciplines'

export function SiteFooter() {
  return (
    <footer data-theme="dark">
      <div className="wrap">
        <FooterCta />

        <div className="grid-12 gap-y-12 pb-12 pt-16 md:pb-16 md:pt-24">
          <div className="col-span-4 md:col-span-12 lg:col-span-4">
            <Link href="/" className="inline-block" aria-label="NextX, to the home page">
              <Image src="/brand/nextx-agency-logo-on-dark.png" alt="" width={1745} height={749} sizes="176px" className="h-auto w-[11rem]" />
            </Link>
            <p className="t-small mt-5 max-w-[30ch]">Design, marketing, websites and software from {site.location.city}.</p>
          </div>

          <nav aria-label="Footer" className="col-span-2 md:col-span-3 lg:col-span-2 lg:col-start-6">
            <p className="mb-5 text-[0.8125rem] font-semibold text-fg-3">Pages</p>
            <ul className="grid">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-arrow link-line py-1.5 font-normal !leading-snug">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/nl" lang="nl" className="link-arrow link-line py-1.5 font-normal !leading-snug">Nederlands</Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Services" className="col-span-2 md:col-span-4 lg:col-span-2">
            <p className="mb-5 text-[0.8125rem] font-semibold text-fg-3">Services</p>
            <ul className="grid">
              {specialties.map((specialty) => (
                <li key={specialty.id}>
                  <Link href={`/services#${specialty.id}`} className="link-arrow link-line py-1.5 font-normal !leading-snug">
                    {specialty.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/services#website-subscriptions" className="link-arrow link-line py-1.5 font-normal !leading-snug">Website subscriptions</Link>
              </li>
            </ul>
          </nav>

          <div className="col-span-4 md:col-span-5 lg:col-span-3 lg:col-start-10">
            <p className="mb-5 text-[0.8125rem] font-semibold text-fg-3">Contact</p>
            <ul className="grid">
              <li>
                <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="link-arrow link-line">
                  WhatsApp {site.phone.display}
                  <ArrowOut />
                </a>
              </li>
              <li>
                <a href={mailHref} className="link-arrow link-line break-all">
                  {site.email}
                  <ArrowOut />
                </a>
              </li>
              <li>
                <a href={site.facebook} target="_blank" rel="noopener noreferrer" className="link-arrow link-line">
                  Facebook
                  <ArrowOut />
                </a>
              </li>
              <li>
                <a href={site.sisterSite.href} target="_blank" rel="noopener noreferrer" className="link-arrow link-line">
                  {site.sisterSite.label}
                  <ArrowOut />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p className="meta pb-24 pt-6 lg:pb-6">© {new Date().getFullYear()} {site.name} · {site.location.city}, {site.location.country}</p>
      </div>
    </footer>
  )
}
