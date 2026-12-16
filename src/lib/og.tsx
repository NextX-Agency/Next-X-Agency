/* eslint-disable @next/next/no-img-element */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { ReactElement } from 'react'

export const socialImageSize = { width: 1200, height: 630 } as const

/** Archivo ExtraBold, so the shared image carries the same headline face as the site. */
export async function socialFonts() {
  try {
    const data = await readFile(join(process.cwd(), 'src/assets/Archivo-ExtraBold.ttf'))
    return [{ name: 'Archivo', data, weight: 800 as const, style: 'normal' as const }]
  } catch {
    return []
  }
}

/** Mirrors the homepage: ink ground, the three-word headline, and real work beside it (a site and a campaign post). */
export function SocialImage({ origin }: { origin: string }) {
  return (
    <div
      style={{
        display: 'flex',
        position: 'relative',
        width: '100%',
        height: '100%',
        background: '#0e0d0c',
        color: '#eeebe5',
        padding: 64,
        fontFamily: 'Archivo, Arial, sans-serif',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          position: 'absolute',
          right: -150,
          top: 150,
          width: 640,
          borderRadius: 10,
          overflow: 'hidden',
          transform: 'rotate(-5deg)',
          boxShadow: '0 40px 80px rgba(0,0,0,0.6)',
        }}
      >
        <div style={{ display: 'flex', height: 28, background: '#e9e6df' }} />
        <img src={`${origin}/work/bhaggoes-home.jpg`} alt="" width={640} height={400} />
      </div>
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          right: 290,
          top: 236,
          width: 236,
          height: 295,
          borderRadius: 18,
          overflow: 'hidden',
          transform: 'rotate(6deg)',
          boxShadow: '0 30px 60px rgba(0,0,0,0.6)',
        }}
      >
        <img src={`${origin}/work/back-to-2k16-save-the-date.jpg`} alt="" width={236} height={295} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%' }}>
        <img src={`${origin}/brand/nextx-logo-colored.png`} alt="NextX Agency" width={168} height={72} />
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 104, fontWeight: 800, letterSpacing: '-0.055em', lineHeight: 0.9 }}>
          <span>Design,</span>
          <span>marketing</span>
          <span style={{ display: 'flex' }}>
            and websites<span style={{ color: '#ff5a00' }}>.</span>
          </span>
        </div>
        <span style={{ color: '#b3ada5', fontSize: 24, fontWeight: 800, letterSpacing: '-0.01em' }}>NextX Agency · Paramaribo, Suriname</span>
      </div>
    </div>
  )
}

export function renderSocialImage(origin: string): ReactElement {
  return <SocialImage origin={origin} />
}
