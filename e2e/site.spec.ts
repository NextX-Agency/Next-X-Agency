import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const widths = [320, 375, 390, 430, 768, 1024, 1440, 1920]
const routes = [
  '/',
  '/projects',
  '/services',
  '/about',
  '/contact',
  '/examples',
  '/blog',
  '/nl',
  '/nl/blog',
  '/nl/website-laten-maken-suriname',
  '/nl/social-media-marketing-suriname',
  '/portfolio/bhaggoes-car-palace',
  '/portfolio/back-to-2k16',
  '/portfolio/shop-nextx',
  '/portfolio/indef-design',
]
const screenshots = process.env.SCREENSHOT_DIR ?? 'test-results/screenshots'

for (const route of routes) {
  test(`responsive layout, imagery and accessibility: ${route}`, async ({
    context,
  }) => {
    // Every picture at every width: /services alone takes about two minutes.
    test.setTimeout(300_000)
    // Nexa's chat only accepts the live domains, so answer for it here.
    await context.route('https://www.shop-nextx.com/api/chat', (route) =>
      route.fulfill({ json: {}, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }),
    )
    const errors: string[] = []
    for (const width of widths) {
      // Keep each viewport's navigation and native lazy-loading checks independent.
      const page = await context.newPage()
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 })
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' })
      expect(response?.status()).toBe(200)
      await expect(page.locator('main h1')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: 'instant' }),
      )
      // Every image that is rendered at this width must load. Art-directed
      // alternates hidden with display:none are lazy and correctly never load.
      for (const image of await page.locator('img').all()) {
        if (!(await image.evaluate((element) => element.getClientRects().length > 0)))
          continue
        await image.evaluate((element) =>
          element.scrollIntoView({ behavior: 'instant' }),
        )
        await expect
          .poll(
            () =>
              image.evaluate((element) => {
                const img = element as HTMLImageElement
                return img.complete && img.naturalWidth > 0
              }),
            {
              message: `Image ${await image.getAttribute('alt')} at ${width}px on ${route}`,
            },
          )
          .toBe(true)
      }
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: 'instant' }),
      )
      await expect
        .poll(() =>
          page.evaluate(() =>
            Array.from(document.images)
              .filter((img) => img.getClientRects().length > 0)
              .filter((img) => !img.complete || img.naturalWidth === 0)
              .map((img) => img.getAttribute('src')),
          ),
        )
        .toEqual([])
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true)
      expect(await page.locator('main h1').count()).toBe(1)
      if (width === 390 || width === 1440) {
        mkdirSync(screenshots, { recursive: true })
        await page.screenshot({
          path: join(
            screenshots,
            `${route.replaceAll('/', '-').replace(/^-/, '') || 'home'}-${width}.png`,
          ),
          fullPage: true,
        })
        // The full-page capture brings every scroll entrance into view; scan
        // the settled page, not text that is still fading in.
        // Ambient loops (the concept strip, floating mockups) never finish by
        // design; every entrance must settle.
        await page.waitForFunction(() =>
          document.getAnimations().every(
            (a) =>
              a.playState !== 'running' ||
              // Scroll-linked depth follows the scroll position and never finishes.
              !(a.timeline instanceof DocumentTimeline) ||
              a.effect?.getTiming().iterations === Infinity ||
              ((a.effect as KeyframeEffect | null)?.target as Element | null)?.closest('.nx-marquee'),
          ),
        )
        // The full-page capture brings every scroll entrance into view; scan
        // the settled page, not text that is still fading in.
        // Ambient loops (the concept strip, floating mockups) never finish by
        // design; every entrance must settle.
        await page.waitForFunction(() =>
          document.getAnimations().every(
            (a) =>
              a.playState !== 'running' ||
              // Scroll-linked depth follows the scroll position and never finishes.
              !(a.timeline instanceof DocumentTimeline) ||
              a.effect?.getTiming().iterations === Infinity ||
              ((a.effect as KeyframeEffect | null)?.target as Element | null)?.closest('.nx-marquee'),
          ),
        )
        const accessibility = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze()
        expect(
          accessibility.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.target),
          })),
        ).toEqual([])
      }
      await page.close()
    }
    expect(errors).toEqual([])
  })
}

test('mobile menu closes with Escape and navigation; keyboard focus returns', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Menu', exact: true })
  await menu.click()
  await expect(
    page.getByRole('navigation', { name: 'Mobile menu' }),
  ).toBeVisible()
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze())
      .violations,
  ).toEqual([])
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await expect(
    page.getByRole('navigation', { name: 'Mobile menu' }),
  ).toHaveCount(0)
  await menu.click()
  await page
    .getByRole('navigation', { name: 'Mobile menu' })
    .getByRole('link', { name: 'About' })
    .click()
  await expect(page).toHaveURL(/\/about$/)
  await expect(
    page.getByRole('navigation', { name: 'Mobile menu' }),
  ).toHaveCount(0)
})

test('contact validation, preset, failure and success without real email', async ({
  page,
}) => {
  let submissions = 0
  await page.route('**/api/contact', (route) => {
    submissions++
    return route.fulfill({
      status: submissions === 1 ? 500 : 200,
      contentType: 'application/json',
      body: JSON.stringify(
        submissions === 1 ? { error: 'Test failure' } : { success: true, notificationAccepted: true, confirmationAccepted: true },
      ),
    })
  })
  await page.goto('/contact?dienst=photography-media')
  await expect(page.locator('#service_type')).toHaveValue('Photography & Media')
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(page.locator('#name')).toBeFocused()
  await expect(page.locator('#name-error')).toHaveText('Please enter your name.')
  expect(submissions).toBe(0)
  await page.locator('#name').fill('Browser Test')
  await page.locator('#email').fill('invalid')
  await page.locator('#message').fill('A test without real email delivery.')
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(page.locator('#email')).toBeFocused()
  expect(submissions).toBe(0)
  await page.locator('#email').fill('browser@example.com')
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(page.locator('form').getByRole('alert')).toContainText(
    'Test failure',
  )
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Thank you, Browser.')
  await expect(page.getByRole('status')).toBeFocused()
  expect(submissions).toBe(2)
})

test('gallery full-screen viewing, keyboard navigation, close and focus restoration', async ({
  page,
}) => {
  await page.goto('/portfolio/shop-nextx')
  const image = page.getByRole('button', { name: /^Enlarge image 1:/ })
  await image.click()
  const viewer = page.getByRole('dialog')
  await expect(viewer).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(
    page.getByRole('button', { name: 'Next image' }),
  ).toBeVisible()
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze())
      .violations,
  ).toEqual([])
  await page.keyboard.press('Escape')
  await expect(viewer).toHaveCount(0)
  await expect(image).toBeFocused()
})

test('reduced motion leaves content and galleries usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('#hero-title')).toBeVisible()
  expect(
    await page
      .locator('#hero-title')
      .evaluate((el) => parseFloat(getComputedStyle(el).animationDuration)),
  ).toBeLessThan(0.01)
  // The paper stands there finished.
  await expect(page.locator('.nx-fold img[data-paper="plane"]')).toBeVisible()
  await expect(page.locator('.nx-fold img[data-paper="flat"]')).toBeHidden()
  await page.goto('/portfolio/indef-design')
  await page.getByRole('button', { name: /^Enlarge image 1:/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('internal links, demo routes, sitemap and missing projects', async ({
  page,
  request,
}) => {
  const paths = new Set<string>()
  for (const route of [...routes, '/examples']) {
    await page.goto(route)
    for (const href of await page
      .locator('a[href^="/"]')
      .evaluateAll((links) =>
        links.map((link) => link.getAttribute('href')!),
      )) {
      paths.add(href.split('?')[0].split('#')[0])
    }
  }
  for (const path of paths)
    expect((await request.get(path)).status(), path).toBe(200)
  expect((await request.get('/portfolio/private-draft')).status()).toBe(404)
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.status()).toBe(200)
  expect(await sitemap.text()).toContain('/portfolio/shop-nextx')
  expect(await sitemap.text()).toContain('/portfolio/bhaggoes-car-palace')
  expect(await sitemap.text()).not.toContain('private-draft')
  expect(await sitemap.text()).not.toContain('/examples/')
  // Only blog posts carry a change date; the rest of the site has none to give.
  for (const entry of (await sitemap.text()).split('<url>').filter((entry) => entry.includes('<lastmod>')))
    expect(entry).toContain('/blog/')
})

test('the order slip closes with Escape and keeps the order', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/examples/restaurant-menu-site')
  await page.getByRole('button', { name: /^Add / }).first().click()
  const slip = page.getByRole('button', { name: /Your slip/ })
  await slip.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(slip).toContainText('1')
})

test('the paper follows the scroll from sheet to plane', async ({ page }) => {
  await page.goto('/')
  const scene = page.locator('.nx-fold')
  const scrollInto = (part: number) =>
    scene.evaluate((el, part) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (el.clientHeight - window.innerHeight) * part, behavior: 'instant' }), part)
  await scrollInto(0)
  await expect(scene.locator('img.is-now')).toHaveAttribute('data-paper', 'flat')
  await scrollInto(0.78)
  await expect(scene.locator('img.is-now')).toHaveAttribute('data-paper', 'plane')
  await expect(scene.locator('li.is-now')).toContainText('Launch')
})

test('ask the paper answers with a service and its price', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/services')
  const advice = page.getByRole('region', { name: 'Not sure? Ask the paper' })
  await advice.getByRole('button', { name: 'We want to sell online' }).click()
  await expect(advice.getByText('Starter webshop')).toBeInViewport()
  await advice.getByRole('link', { name: 'Ask for this' }).click()
  await expect(page).toHaveURL(/service=starter-webshop/)
  await expect(page.locator('#service_type')).toHaveValue('Starter webshop')
})

test('an example fills the receipt, and the receipt comes out as a picture', async ({ page }) => {
  await page.goto('/services')
  const builder = page.getByRole('region', { name: 'Add it up' })
  const example = builder.getByRole('button', { name: 'Selling online' })
  await example.click()
  await expect(example).toHaveAttribute('aria-pressed', 'true')
  await expect(builder.getByText('First 12 months')).toBeVisible()
  const download = page.waitForEvent('download')
  await builder.getByRole('button', { name: 'Receipt as a picture' }).click()
  expect((await download).suggestedFilename()).toBe('nextx-receipt.png')
  await builder.getByRole('checkbox', { name: /^Logo design/ }).uncheck()
  await expect(example).toHaveAttribute('aria-pressed', 'false')
})

test('Nexa gets the list from the receipt as a question', async ({ page }) => {
  const asked: string[] = []
  await page.route('https://www.shop-nextx.com/api/chat', (route) => {
    asked.push(route.request().postData() ?? '')
    return route.fulfill({ json: {}, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } })
  })
  await page.goto('/services')
  await page.waitForFunction(() => window.nexa)
  const builder = page.getByRole('region', { name: 'Add it up' })
  await expect(builder.getByRole('button', { name: 'Not sure? Ask Nexa' })).toBeVisible()
  await builder.getByRole('button', { name: 'Opening a business' }).click()
  await builder.getByRole('button', { name: 'Ask Nexa if this is right' }).click()
  await expect.poll(() => asked.join()).toContain('Logo design, One-page website, Basic hosting')
})

test('the builder demo paints the example house and a photo of the visitor', async ({ page }) => {
  const sent: { width: number; height: number; photo: string }[] = []
  let status = 200
  await page.route('https://www.shop-nextx.com/api/paint', (route) => {
    if (route.request().method() === 'POST') sent.push(route.request().postDataJSON())
    return route.fulfill({
      status,
      json: { walls: [[[20, 20], [600, 20], [600, 400], [20, 400]]], skip: [] },
      headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
    })
  })
  await page.goto('/examples/business-card-site')
  const tool = page.getByRole('region', { name: 'Try a colour before you buy the paint' })
  await tool.scrollIntoViewIfNeeded()
  await tool.getByRole('button', { name: 'blue', exact: true }).click()
  await expect(tool.getByRole('img', { name: 'House in Kwatta with blue walls' })).toBeVisible()
  expect(sent).toHaveLength(0)

  const photo = tool.locator('input[type=file]')
  await photo.setInputFiles('public/demo-assets/kader-wood.webp')
  await expect(tool.getByRole('img', { name: 'Your house with yellow walls' })).toBeVisible()
  expect(sent[0].photo.startsWith('/9j/')).toBe(true)
  expect(Math.max(sent[0].width, sent[0].height)).toBeLessThanOrEqual(1120)
  await tool.getByRole('button', { name: 'mint' }).click()
  expect(sent).toHaveLength(1)

  status = 429
  await photo.setInputFiles('public/demo-assets/kader-roof.webp')
  await expect(tool.getByRole('status')).toContainText('You have used your photos for now')
  await tool.getByRole('button', { name: 'Ask the price of mint walls' }).click()
  await expect(page.getByLabel('What should happen?')).toHaveValue('Paint the outside walls of my house mint.')
})

test('the clothing demo advises a size and puts that one in the bag', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/examples/starter-webshop#/linen-dress')
  await page.getByText('Which size am I?').click()
  await page.getByRole('group', { name: 'What do you usually wear?' }).getByRole('button', { name: 'L', exact: true }).click()
  await page.getByRole('button', { name: 'Close', exact: true }).click()
  await expect(page.getByText('Take M')).toBeVisible()
  await page.getByRole('slider', { name: /How tall are you/ }).fill('195')
  await expect(page.getByText('At 195 cm it ends just under your knee.')).toBeVisible()
  await page.getByRole('button', { name: 'Put in bag' }).click()
  await page.getByRole('link', { name: 'View bag' }).click()
  await expect(page.getByText(/, size M/)).toBeVisible()
})

test('back closes the picture viewer and stays on the project', async ({ page }) => {
  await page.goto('/projects')
  await page.goto('/portfolio/shop-nextx')
  await page.getByRole('button', { name: /^Enlarge image 1:/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page).toHaveURL(/shop-nextx$/)
})

test('a half-written message is still there after leaving the page', async ({ page }) => {
  await page.goto('/contact')
  await page.locator('#message').fill('We are opening a bakery and need a logo.')
  await page.goto('/about')
  await page.goBack()
  await expect(page.locator('#message')).toHaveValue('We are opening a bakery and need a logo.')
})

test('a moving strip slows to a stop with its button and sets off again', async ({ page }) => {
  await page.goto('/')
  const strip = page.locator('.nx-clients .nx-marquee')
  await strip.scrollIntoViewIfNeeded()
  const rate = () => strip.evaluate((el) => el.firstElementChild!.getAnimations()[0].playbackRate)
  const button = page.locator('.nx-clients button')
  await button.click()
  await expect.poll(rate).toBe(0)
  await button.click()
  await expect.poll(rate).toBeGreaterThan(0.9)
})

test('a link halfway down a page opens the next page at its top', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/projects')
  await page.getByRole('link', { name: 'View project: Bhaggoes Car Palace' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Bhaggoes Car Palace' })).toBeInViewport()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await page.goBack()
  await expect(page).toHaveURL(/projects$/)
  expect(errors).toEqual([])
})

test('a price tile unfolds and folds away again', async ({ page }) => {
  await page.goto('/services')
  const tile = page.locator('details.nx-price').first()
  const body = tile.locator('.nx-price-body')
  await tile.locator('summary').click()
  await expect(body).toBeVisible()
  await tile.locator('summary').click()
  await expect(body).toBeHidden()
})

test('the next page slides over the last one while the header stays put', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    const seen = new Set<string>()
    Object.assign(window, { seen })
    const look = () => {
      for (const animation of document.getAnimations()) if (animation instanceof CSSAnimation) seen.add(animation.animationName)
      requestAnimationFrame(look)
    }
    look()
  })
  await page.getByRole('link', { name: 'Services', exact: true }).first().click()
  await expect(page).toHaveURL(/services$/)
  await expect.poll(() => page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen])).toContain('nx-sheet-over')
  await expect(page.locator('header').first()).toBeInViewport()
})
