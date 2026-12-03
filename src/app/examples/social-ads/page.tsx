'use client'

import Image from 'next/image'
import { useState } from 'react'
import { DemoOutro } from '../_components/DemoOutro'

const themes = {
  forest: { name: 'Forest', bg: '#31452f', fg: '#e9e1d3', accent: '#b7c49f' },
  clay: { name: 'Clay', bg: '#9a4f32', fg: '#f6eadb', accent: '#f0c58d' },
  night: { name: 'Night', bg: '#161a22', fg: '#f1ede4', accent: '#e8b04b' },
} as const
type ThemeKey = keyof typeof themes

const formats = [
  { id: 'feed', label: 'Feed 1080×1080', ratio: '1 / 1' },
  { id: 'portrait', label: 'Feed 1080×1350', ratio: '4 / 5' },
  { id: 'story', label: 'Story 1080×1920', ratio: '9 / 16' },
] as const

const month = [
  ['Mon', 'New roast'], ['Thu', 'Behind the bar'], ['Mon', 'Weekend offer'], ['Thu', 'Customer cup'],
  ['Mon', 'Menu favourite'], ['Thu', 'Open late'], ['Mon', 'Bean of the month'], ['Thu', 'Loyalty card'],
]

export default function SocialAdsPage() {
  const [theme, setTheme] = useState<ThemeKey>('forest')
  const [format, setFormat] = useState<(typeof formats)[number]['id']>('feed')
  const t = themes[theme]
  const ratio = formats.find((f) => f.id === format)!.ratio
  const vars = { '--bg': t.bg, '--fg': t.fg, '--ac': t.accent, fontFamily: 'var(--font-demo-warm)' } as React.CSSProperties

  return <div className="min-h-screen bg-[#ece5d8] text-[#17241e]" style={vars}>
    <header className="border-b border-[#17241e]/20"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8"><span className="text-lg font-semibold">SAVANA <span className="font-normal text-[#56645a]">/ ad studio</span></span><nav className="flex gap-5 text-xs font-semibold uppercase tracking-[0.14em]"><a href="#ads">Ads</a><a href="#print">Print</a><a href="#month">Month</a></nav></div></header>
    <main>
      <section className="mx-auto max-w-7xl px-5 pb-10 pt-14 md:px-8 md:pt-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#557047]">Monthly design package</p>
        <h1 className="mt-5 max-w-3xl text-5xl font-semibold leading-[0.92] tracking-[-0.06em] md:text-7xl">One look, every format.</h1>
        <p className="mt-6 max-w-xl text-lg leading-7 text-[#56645a]">The same campaign for a fictional coffee brand, as a feed ad, a story, a print flyer and a profile set. Pick a theme and a format.</p>
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Theme">
          {(Object.keys(themes) as ThemeKey[]).map((key) => <button key={key} type="button" aria-pressed={theme === key} onClick={() => setTheme(key)} className={`flex items-center gap-2 border px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] ${theme === key ? 'border-[#17241e] bg-[#17241e] text-[#ece5d8]' : 'border-[#17241e]/30'}`}><span className="h-3 w-3 rounded-full" style={{ background: themes[key].bg }} />{themes[key].name}</button>)}
        </div>
      </section>

      <section id="ads" className="mx-auto grid max-w-7xl gap-10 px-5 py-10 md:grid-cols-[0.8fr_1.2fr] md:items-center md:px-8">
        <div>
          <h2 className="text-3xl font-semibold tracking-[-0.05em] md:text-4xl">Social media ads</h2>
          <p className="mt-3 max-w-sm text-[#56645a]">Feed ads in two sizes and the story format as an add-on, all from one design.</p>
          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Format">{formats.map((f) => <button key={f.id} type="button" aria-pressed={format === f.id} onClick={() => setFormat(f.id)} className={`border px-3 py-2 text-xs font-semibold ${format === f.id ? 'border-[#17241e] bg-[#17241e] text-[#ece5d8]' : 'border-[#17241e]/30'}`}>{f.label}</button>)}</div>
        </div>
        <div className="grid place-items-center bg-[#d9d0bf] p-6 md:p-10">
          <div className="relative w-full overflow-hidden shadow-xl transition-[aspect-ratio,max-width] duration-300" style={{ aspectRatio: ratio, maxWidth: format === 'story' ? '17rem' : format === 'portrait' ? '23rem' : '28rem', background: 'var(--bg)', color: 'var(--fg)' }}>
            <Image src="/demo-assets/savana-cup.jpg" alt="" fill sizes="(min-width: 768px) 28rem, 100vw" className="object-cover opacity-45 mix-blend-luminosity" />
            <div className="relative flex h-full flex-col justify-between p-[7%]"><span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--ac)' }}>New roast</span><div><p className="text-[clamp(2rem,6vw,3.25rem)] font-semibold leading-[0.9] tracking-[-0.06em]">Slow mornings, dark green.</p><p className="mt-3 text-sm" style={{ color: 'var(--ac)' }}>Savana Coffee · Paramaribo</p></div></div>
          </div>
        </div>
      </section>

      <section id="print" className="mx-auto grid max-w-7xl gap-6 px-5 py-14 md:grid-cols-[0.9fr_1.1fr] md:px-8">
        <div className="grid place-items-center bg-[#d9d0bf] p-6 md:p-10">
          <div className="relative w-full max-w-[19rem] overflow-hidden shadow-xl" style={{ aspectRatio: '210 / 297', background: 'var(--fg)', color: 'var(--bg)' }}>
            <div className="relative h-[46%]"><Image src="/demo-assets/savana-packaging.webp" alt="" fill sizes="19rem" className="object-cover" /></div>
            <div className="p-[8%]"><p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em]">A4 flyer · print-ready</p><p className="mt-2 text-3xl font-semibold leading-[0.95] tracking-[-0.05em]">Buy a bag, get the cup.</p><p className="mt-3 text-xs leading-5 opacity-75">Every Saturday in June. Bring this flyer to the bar.</p><p className="mt-5 inline-block px-3 py-1.5 text-xs font-semibold" style={{ background: 'var(--bg)', color: 'var(--fg)' }}>savana.example</p></div>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-8">
          <div><h2 className="text-3xl font-semibold tracking-[-0.05em] md:text-4xl">Print and profile</h2><p className="mt-3 max-w-md text-[#56645a]">Four print-ready A4 flyers a month, plus a profile photo and cover in the same theme.</p></div>
          <div className="relative overflow-hidden" style={{ background: 'var(--bg)', color: 'var(--fg)' }}>
            <div className="relative aspect-[3/1]"><Image src="/demo-assets/savana-menu.jpg" alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover opacity-50 mix-blend-luminosity" /><p className="absolute bottom-4 left-[7.5rem] text-xl font-semibold tracking-[-0.04em]">Savana Coffee</p></div>
            <div className="absolute bottom-3 left-4 grid h-20 w-20 place-items-center rounded-full border-4 text-4xl font-semibold" style={{ background: 'var(--bg)', borderColor: 'var(--fg)' }}>S</div>
            <div className="h-10" />
          </div>
        </div>
      </section>

      <section id="month" className="border-t border-[#17241e]/20 px-5 py-14 md:px-8 md:py-20">
        <div className="mx-auto max-w-7xl"><h2 className="text-3xl font-semibold tracking-[-0.05em] md:text-4xl">A month, planned</h2><p className="mt-3 text-[#56645a]">Eight ads, two a week, all in one theme.</p>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{month.map(([day, title], i) => <li key={title} className="aspect-[4/3] p-4" style={{ background: 'var(--bg)', color: 'var(--fg)' }}><span className="text-[0.65rem] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--ac)' }}>Week {Math.floor(i / 2) + 1} · {day}</span><p className="mt-6 text-xl font-semibold leading-tight tracking-[-0.04em]">{title}</p></li>)}</ol>
        </div>
      </section>
    </main>
    <DemoOutro />
  </div>
}
