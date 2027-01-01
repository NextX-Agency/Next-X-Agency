/// <reference types="react/canary" />
import { ViewTransition, type ReactNode } from 'react'

/** The same piece of work on two pages: it travels from its tile to the top of its project page.
    `enter` is for a piece the last page did not show: it then comes up on its own, still in front. */
export function WorkMorph({ slug, enter = false, children }: { slug: string; enter?: boolean; children: ReactNode }) {
  return <ViewTransition name={`work-${slug}`} default="none" share="nx-work" enter={enter ? 'nx-work' : 'none'}>{children}</ViewTransition>
}
