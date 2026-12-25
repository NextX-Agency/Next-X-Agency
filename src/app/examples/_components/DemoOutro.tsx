'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { WantThis } from '@/components/concepts/WantThis'
import { examples, findExample } from '@/content/examples'
import { allServices, formatPrice, includedEverywhere } from '@/content/services'

/**
 * Closes every demo in NextX's own voice: which package this is, what it costs,
 * and where in the demo each part of it can be seen.
 */
export function DemoOutro() {
  const example = findExample(usePathname().split('/')[2] ?? '')
  const service = allServices.find((item) => item.id === example?.serviceId)
  if (!example || !service) return null
  const builds = example.group === 'websites' || example.group === 'ecommerce'
  const others = examples.filter((item) => item.group === example.group && item.slug !== example.slug).slice(0, 3)

  return (
    <aside className="demo-pack" aria-labelledby="demo-pack-title">
      <div className="demo-pack-in">
        <div className="demo-pack-lead">
          <h2 id="demo-pack-title">{service.name}</h2>
          <p className="demo-pack-price">{formatPrice(service.price)}</p>
          <p>{service.summary}</p>
          <div className="demo-pack-actions">
            <WantThis example={example} label="I want this" />
            <Link href={`/services#${service.category.id}`} className="demo-pack-link">Full price list</Link>
          </div>
        </div>
        <div>
          <h3>What you get, and where to see it here</h3>
          <ul className="demo-pack-list">
            {service.includes.map((item) => {
              const href = example.seen?.[item]
              return (
                <li key={item}>
                  <span>{item}</span>
                  {href && <a href={href} aria-label={`Show me: ${item}`}>Show me</a>}
                </li>
              )
            })}
          </ul>
          {builds && <p className="demo-pack-always">Every site also comes with: {includedEverywhere.map((item) => item.charAt(0).toLowerCase() + item.slice(1)).join(', ').replace('sSL', 'SSL')}.</p>}
        </div>
      </div>
      <div className="demo-pack-foot">
        <p>This is a made-up brand. Its names, prices and figures are samples, and nothing you fill in is sent.</p>
        <nav aria-label="More concepts">
          {others.map((item) => <Link key={item.slug} href={`/examples/${item.slug}`}>{item.kind}</Link>)}
          <Link href="/examples">All concepts</Link>
        </nav>
      </div>
    </aside>
  )
}
