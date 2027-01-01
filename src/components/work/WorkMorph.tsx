/// <reference types="react/canary" />
import { ViewTransition, type ReactNode } from 'react'

/** The same piece of work on two pages: it travels from its tile to the top of its project page. */
export function WorkMorph({ slug, children }: { slug: string; children: ReactNode }) {
  return <ViewTransition name={`work-${slug}`} default="none" share="nx-work">{children}</ViewTransition>
}
