import { afterEach, describe, expect, it, vi } from 'vitest'
import { cmsUrl, findTranslation, formatDate, getPost, getPosts, postPath, renderBody, withAnchors, type PostSummary } from './blog'

const id = '0f0f0f0f-1111-2222-3333-444444444444'

describe('blog post HTML', () => {
  it('drops scripts, handlers, pasted styles and empty paragraphs', () => {
    expect(renderBody('<p style="color:red" onclick="x()">Hi</p><script>alert(1)</script><p>&nbsp;</p><a href="javascript:x()">a</a>')).toBe('<p>Hi</p><a>a</a>')
  })
  it('keeps one h1 per page and makes new tabs safe', () => {
    expect(renderBody('<h1>Costs</h1><a href="https://example.com" target="_blank">x</a>')).toBe('<h2>Costs</h2><a href="https://example.com" target="_blank" rel="noopener noreferrer">x</a>')
  })
  it('gives titles unique anchors and readable contents', () => {
    const { html, headings } = withAnchors('<h2>Prices &amp; terms</h2><p>x</p><h2>Prices &amp; <em>terms</em></h2>')
    expect(headings).toEqual([{ id: 'prices-terms', text: 'Prices & terms' }, { id: 'prices-terms-1', text: 'Prices & terms' }])
    expect(html).toContain('<h2 id="prices-terms-1">Prices &amp; <em>terms</em></h2>')
  })
  it('optimizes CMS pictures and removes pictures from elsewhere', () => {
    const html = renderBody(`<p><img src="${cmsUrl}/assets/${id}?width=800" alt="A sign" width="800" height="500"></p><img src="https://elsewhere.test/a.png">`)
    expect(html).toContain('/_next/image?url=')
    expect(html).toContain('alt="A sign"')
    expect(html).not.toContain('elsewhere')
  })
})

describe('reading posts', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs() })

  it('asks only for published posts whose date has passed', async () => {
    const fetch = vi.fn<(url: string) => Promise<Response>>(async () => Response.json({ data: [] }))
    vi.stubGlobal('fetch', fetch)
    vi.stubEnv('CMS_TOKEN', 'test')
    await getPosts()
    const filter = JSON.parse(new URL(fetch.mock.calls[0][0]).searchParams.get('filter')!)
    expect(filter).toEqual({ status: { _eq: 'published' }, published_at: { _lte: '$NOW' } })
  })
  it('looks for an article only in the language of the page', async () => {
    const fetch = vi.fn<(url: string) => Promise<Response>>(async () => Response.json({ data: [] }))
    vi.stubGlobal('fetch', fetch)
    vi.stubEnv('CMS_TOKEN', 'test')
    await getPost('wie', 'nl')
    const filter = JSON.parse(new URL(fetch.mock.calls[0][0]).searchParams.get('filter')!)
    expect(filter).toMatchObject({ status: { _eq: 'published' }, slug: { _eq: 'wie' }, language: { _eq: 'nl' } })
  })
  it('pairs an article with its translation, from both sides', () => {
    const en = { id: '1', slug: 'who', language: 'en', translation_of: null } as PostSummary
    const nl = { id: '2', slug: 'wie', language: 'nl', translation_of: '1' } as PostSummary
    const other = { id: '3', slug: 'prijs', language: 'nl', translation_of: null } as PostSummary
    const posts = [other, en, nl]
    expect(findTranslation(en, posts)).toBe(nl)
    expect(findTranslation(nl, posts)).toBe(en)
    expect(findTranslation(other, posts)).toBeUndefined()
    // The translation is still a draft, so it is not in the list.
    expect(findTranslation(en, [en, other])).toBeUndefined()
    expect([en, nl].map(postPath)).toEqual(['/blog/who', '/nl/blog/wie'])
  })
  it('throws when the CMS is down, except during a build', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 502 }))
    vi.stubEnv('CMS_TOKEN', 'test')
    await expect(getPosts()).rejects.toThrow('502')
    vi.stubEnv('NEXT_PHASE', 'phase-production-build')
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await getPosts()).toEqual([])
  })
  it('dates posts in Paramaribo time', () => {
    expect(formatDate('2026-12-25T01:00:00Z')).toBe('24 December 2026')
    expect(formatDate('2026-12-25T01:00:00Z', 'nl')).toBe('24 december 2026')
  })
})
