'use client'

import { useCallback, useEffect, useRef, useState, ViewTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { mailHref, navigation, site, whatsappHref } from '@/content/site'
import { cn } from '@/lib/utils'

type Theme = 'light' | 'dark'

/**
 * Reads the theme of whatever section sits under the bar, so the header
 * inverts over dark sections without each page having to configure it.
 */
function useThemeBelow(ref: React.RefObject<HTMLElement | null>, darkPaths: readonly string[]) {
  const pathname = usePathname()
  // The server already knows which pages open on a dark section, so the first paint is right instead of flashing light.
  const opensDark = darkPaths.includes(pathname)
  const [theme, setTheme] = useState<Theme>(opensDark ? 'dark' : 'light')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const bar = ref.current
      if (!bar) return
      const y = bar.offsetHeight + 1
      const hit = document
        .elementsFromPoint(window.innerWidth / 2, y)
        .find((el) => !bar.contains(el))
      // While one page slides over the other there is nothing under the bar to read: go by the address, and look again.
      if (!hit || hit === document.documentElement) {
        setTheme(opensDark ? 'dark' : 'light')
        return schedule()
      }
      const section = hit.closest<HTMLElement>('[data-theme]')
      setTheme(section?.dataset.theme === 'dark' ? 'dark' : 'light')
      setScrolled(window.scrollY > 8)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [ref, pathname, opensDark])

  return { theme, scrolled }
}

function isActive(pathname: string, href: string) {
  // A project page lives under /portfolio/…, but it belongs to Projects.
  if (pathname.startsWith('/portfolio/')) return href === '/projects'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteHeader({ darkPaths = [] }: { /** Routes whose first section is dark. */ darkPaths?: readonly string[] }) {
  const headerRef = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  const reduced = useReducedMotion()
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const setOpen = useCallback(
    (next: boolean) => setOpenOn(next ? pathname : null),
    [pathname]
  )
  const { theme, scrolled } = useThemeBelow(barRef, darkPaths)
  const shownTheme: Theme = open ? 'dark' : theme

  const close = useCallback(() => {
    setOpen(false)
    menuButton.current?.focus()
  }, [setOpen])

  // A link to another page leaves the menu open until that page is there; the menu then closes over it.
  const leave = (href: string) => {
    if (href === pathname) setOpen(false)
  }

  // While the menu is open: Escape closes it, Tab stays inside the header,
  // the page behind is inert and does not scroll, and widening the window
  // past the mobile breakpoint closes it.
  useEffect(() => {
    if (!open) return
    const header = headerRef.current
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return close()
      if (e.key !== 'Tab' || !header) return
      const items = Array.from(
        header.querySelectorAll<HTMLElement>('#mobile-menu a[href], button[aria-controls="mobile-menu"]')
      )
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const current = document.activeElement as HTMLElement | null
      if (!current || !header.contains(current)) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && current === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && current === last) {
        e.preventDefault()
        first.focus()
      }
    }
    const desktop = window.matchMedia('(min-width: 48rem)')
    const onWide = () => desktop.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onWide)
    const behind = Array.from(document.querySelectorAll<HTMLElement>('#main, body > footer, main ~ footer, .nx-to-top'))
    behind.forEach((el) => (el.inert = true))
    const overflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onWide)
      behind.forEach((el) => (el.inert = false))
      document.documentElement.style.overflow = overflow
    }
  }, [open, close, setOpen])

  return (
    // data-path changes with every page, and that is what starts the transition between pages.
    <ViewTransition name="nx-header">
    <header ref={headerRef} data-path={pathname} className="fixed inset-x-0 top-0 z-50">
      <div
        ref={barRef}
        data-theme={shownTheme}
        className={cn(
          'relative z-20 transition-[background-color] duration-300',
          scrolled || open ? '' : '!bg-transparent'
        )}
      >
        <div className="wrap flex h-[var(--nav-h)] items-center justify-between">
          <Link
            href="/"
            className="relative block aspect-[1745/749] w-[120px] shrink-0 sm:w-[140px]"
            aria-label="NextX Agency, to the home page"
          >
            <Image
              src="/brand/nextx-agency-logo-black.png"
              alt=""
              fill
              priority
              sizes="140px"
              className={cn('object-contain transition-opacity duration-300', shownTheme === 'dark' && 'opacity-0')}
            />
            <Image
              src="/brand/nextx-agency-logo-on-dark.png"
              alt=""
              fill
              priority
              sizes="140px"
              className={cn('object-contain transition-opacity duration-300', shownTheme === 'light' && 'opacity-0')}
            />
          </Link>

          <nav aria-label="Main menu" className="hidden md:block">
            <ul className="flex items-center gap-6 lg:gap-9">
              {navigation.map((item) => {
                const active = isActive(pathname, item.href)
                if (item.href === '/contact')
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className="btn !min-h-10 bg-fg !px-4 !text-[0.875rem] text-bg hover:bg-accent hover:text-ink aria-[current=page]:bg-accent aria-[current=page]:text-ink"
                      >
                        {item.label}
                      </Link>
                    </li>
                  )
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className="link-line relative py-1 text-[0.9375rem] font-medium"
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <button
            ref={menuButton}
            type="button"
            className="meta -mr-2 flex h-11 items-center gap-2 rounded-full bg-bg px-3 text-fg md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
          >
            {open ? 'Close' : 'Menu'}
            <span className="relative block h-2.5 w-4" aria-hidden="true">
              <span className={cn('absolute left-0 h-px w-4 bg-current transition-transform duration-300', open ? 'top-1 rotate-45' : 'top-0')} />
              <span className={cn('absolute left-0 h-px w-4 bg-current transition-transform duration-300', open ? 'top-1 -rotate-45' : 'top-2')} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            data-theme="dark"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-10 flex scroll-pt-[var(--nav-h)] flex-col overflow-y-auto overscroll-contain pt-[var(--nav-h)] md:hidden"
            initial={reduced ? false : { clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.45, ease: [0.2, 0.7, 0.1, 1] }}
          >
            <nav aria-label="Mobile menu" className="wrap flex-1 pt-[clamp(0rem,2svh,1.5rem)]">
              {/* Type and rows follow the screen height, so all eight fit from 560px up; below that the menu scrolls. */}
              <ul>
                {[{ href: '/', label: 'Home' }, ...navigation].map((item, i) => (
                  <li key={item.href} className="overflow-clip [overflow-clip-margin:4px]">
                    <Link
                      href={item.href}
                      aria-current={(item.href === '/' ? pathname === '/' : isActive(pathname, item.href)) ? 'page' : undefined}
                      className="enter-rise flex min-h-[clamp(2.25rem,6.6svh,3.6rem)] items-center justify-between"
                      style={{ animationDelay: `${60 + i * 35}ms`, animationDuration: '620ms' }}
                      onClick={() => leave(item.href)}
                    >
                      <span className="t-h1 text-[length:clamp(1.5rem,5svh,2.5rem)]">{item.label}</span>
                      <span className="text-accent" aria-hidden="true">↗</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="wrap pb-[clamp(0.5rem,2svh,2rem)] pt-[clamp(0.5rem,2.5svh,1.5rem)]">
              <Link href="/contact" className="btn btn-primary mb-[clamp(0.25rem,1.5svh,1rem)] w-full justify-between" onClick={() => leave('/contact')}>
                Start a project
                <span aria-hidden="true">→</span>
              </Link>
              <div className="flex items-center justify-between gap-4">
                <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="t-small flex min-h-11 items-center text-fg">
                  WhatsApp {site.phone.display}
                </a>
                <Link href="/nl" lang="nl" className="t-small flex min-h-11 items-center" onClick={() => leave('/nl')}>
                  Nederlands
                </Link>
              </div>
              <a href={mailHref} className="t-small flex min-h-11 items-center text-fg">
                {site.email}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
    </ViewTransition>
  )
}
