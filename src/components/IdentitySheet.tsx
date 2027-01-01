import Image from 'next/image'
import { cn } from '@/lib/utils'

/** The NextX identity as a specimen: the mark with its three colours. */
export function IdentitySheet({ className }: { className?: string }) {
  return (
    <div className={cn('nx-identity', className)}>
      <Image src="/brand/nextx-agency-logo-on-dark.png" alt="The NextX Agency logo" width={1745} height={749} loading="eager" sizes="(min-width: 48rem) 26rem, 80vw" />
      <div className="nx-identity-chips" aria-hidden="true">
        <span style={{ background: 'var(--orange)' }} />
        <span style={{ background: 'var(--paper)' }} />
        <span style={{ background: 'var(--ink)' }} />
      </div>
    </div>
  )
}
