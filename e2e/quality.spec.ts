import { expect, test } from '@playwright/test'
import { examples } from '../src/content/examples'
import { findService } from '../src/content/services'

for (const example of examples) {
  test(`fictional demo remains usable at phone and desktop widths: ${example.slug}`, async ({
    context,
  }) => {
    const errors: string[] = []
    for (const width of [320, 1440]) {
      // Keep native lazy-loading and scroll restoration independent per viewport.
      const page = await context.newPage()
      page.on('pageerror', (error) => errors.push(error.message))
      await page.setViewportSize({ width, height: 900 })
      const response = await page.goto(`/examples/${example.slug}`)
      expect(response?.status()).toBe(200)
      await expect(page.locator('main')).toHaveCount(1)
      await expect(page.locator('main h1')).toBeVisible()
      await expect(page.locator('.demo-chrome')).toContainText('Concept demo')
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        /noindex/,
      )
      const anchors = await page
        .locator('a[href^="#"]')
        .evaluateAll((links) =>
          links
            .map((link) => link.getAttribute('href')!)
            .filter((href) => href.length > 1),
        )
      // #/name is a page inside the demo, #name a place on the page.
      for (const inner of new Set(anchors.filter((href) => href.startsWith('#/')))) {
        await page.evaluate((hash) => { location.hash = hash }, inner)
        await expect(page.locator('main h1'), inner).toHaveCount(1)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), inner).toBe(true)
      }
      if (anchors.some((href) => href.startsWith('#/'))) await page.goto(`/examples/${example.slug}`)
      for (const anchor of anchors.filter((href) => !href.startsWith('#/')))
        expect(
          await page
            .locator(`[id="${decodeURIComponent(anchor.slice(1))}"]`)
            .count(),
          anchor,
        ).toBeGreaterThan(0)
      for (const image of await page.locator('img').all()) {
        await image.scrollIntoViewIfNeeded()
        await expect
          .poll(() =>
            image.evaluate((element) => {
              const img = element as HTMLImageElement
              return img.complete && img.naturalWidth > 0
            }),
          )
          .toBe(true)
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
      await page.close()
    }
    expect(errors).toEqual([])
  })
}

test('the audit shows today and the proposal on one phone, by button and by keyboard', async ({ page }) => {
  await page.goto('/examples/ux-ui-design')
  const version = page.getByRole('group', { name: 'Version' })
  const line = page.getByRole('slider', { name: 'Share of the proposal shown' })
  await version.getByRole('button', { name: 'Proposal' }).click()
  await expect(line).toHaveValue('100')
  await version.getByRole('button', { name: 'Today' }).click()
  await expect(line).toHaveValue('0')
  await line.focus()
  await page.keyboard.press('ArrowRight')
  await expect(line).toHaveValue('1')
})

test('service inquiry links select a valid service and section anchors resolve', async ({
  page,
}) => {
  await page.goto('/services')
  const links = await page
    .locator('a[href]')
    .evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('href')!),
    )
  for (const href of new Set(
    links.filter((href) => href.startsWith('/contact?service=')),
  )) {
    const id = new URL(href, 'http://localhost').searchParams.get('service')
    const service = findService(id)
    expect(service, href).toBeTruthy()
    await page.goto(href)
    await expect(page.locator('#service_type')).toHaveValue(
      service!.name,
    )
  }
  await page.goto('/')
  for (const href of new Set(
    await page
      .locator('a[href^="/services#"]')
      .evaluateAll((elements) =>
        elements.map((element) => element.getAttribute('href')!),
      ),
  )) {
    await page.goto(href)
    expect(
      await page
        .locator(`[id="${decodeURIComponent(href.split('#')[1])}"]`)
        .count(),
      href,
    ).toBe(1)
  }
})

test('homepage content and primary inquiry link work without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.locator('main h1')).toBeVisible()
  await expect(page.locator('main a[href="/portfolio"]').filter({ visible: true }).first()).toBeVisible()
  const inquiry = page.locator('main a[href="/contact"]').first()
  await expect(inquiry).toBeVisible()
  await inquiry.click()
  await expect(page).toHaveURL(/\/contact$/)
  await expect(page.locator('main h1')).toBeVisible()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
  await context.close()
})

test('every portfolio project has its own page and the back button returns to the work', async ({
  page,
}) => {
  await page.goto('/examples/portfolio-website')
  // The sheets lie over each other: the mouse pulls one out by its name, a click opens it.
  const nanga = page.locator('main a[href="#/nanga"]')
  await nanga.getByRole('heading').hover()
  await expect(nanga).toHaveAttribute('data-open', 'true')
  await nanga.getByRole('heading').click()
  await expect(page.locator('main h1')).toHaveText('Nanga')
  await page.locator('main a', { hasText: 'Next project' }).click()
  await expect(page.locator('main h1')).toHaveText('Mara')
  await page.goBack()
  await page.goBack()
  await expect(page.locator('main a[href="#/nanga"]')).toBeVisible()
})

test('the large webshop answers a search, respects stock and keeps the order', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/examples/larger-webshop')
  await page.getByRole('navigation', { name: 'Departments' }).getByText('Laptops').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('3 products in Laptops')
  await expect(page.getByRole('heading', { name: 'Orion 14 laptop' })).toBeInViewport()

  await page.getByRole('searchbox').fill('vector')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('1 product')
  // The button becomes a counter that stops at what is in the shop.
  await page.getByRole('button', { name: /^Add Vector/ }).click()
  const counter = page.getByRole('group', { name: 'Vector 34 monitor in your cart' })
  await counter.getByRole('button', { name: 'One more' }).click()
  await expect(counter).toContainText('2')
  await expect(counter.getByRole('button', { name: 'One more' })).toBeDisabled()
  await page.getByRole('link', { name: /^Cart/ }).click()
  await page.getByRole('link', { name: 'Check out' }).click()
  await page.getByLabel('Your name').fill('Test')
  await page.getByLabel('Phone number').fill('000')
  await page.getByRole('button', { name: 'Place my order' }).click()
  await page.getByRole('link', { name: 'Follow my order' }).click()
  await expect(page.locator('main article').first()).toContainText('2 × Vector 34 monitor')

  // Typing in the search on another page brings the products back.
  await page.getByRole('searchbox').fill('usb')
  await expect(page.locator('main h1')).toContainText('for “usb”')
})

test('demo pages open at the top and going back returns to the same place', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/examples/portfolio-website')
  await page.locator('main a[href="#/mara"]').scrollIntoViewIfNeeded()
  const place = await page.evaluate(() => scrollY)
  expect(place).toBeGreaterThan(100)
  await page.locator('main a[href="#/mara"]').getByRole('heading').click()
  await expect(page.locator('main h1')).toHaveText('Mara')
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await page.goBack()
  await expect.poll(async () => Math.abs((await page.evaluate(() => scrollY)) - place)).toBeLessThan(5)

  // A link to the page you are already on still takes you to its top.
  await page.goto('/examples/service-website')
  await page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Home' }).click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

test('the dentist confirms a request where you can see it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/examples/service-website#/contact')
  await page.getByRole('combobox').selectOption('Filling')
  await page.getByLabel('First name').fill('Test')
  await page.getByLabel('Phone or WhatsApp').fill('000')
  await expect(page.getByRole('button', { name: 'Pick a time first' })).toBeDisabled()
  await page.getByRole('group', { name: 'Pick a free time' }).getByRole('button').first().click()
  await page.getByRole('button', { name: /^Ask for / }).click()
  await expect(page.getByRole('heading', { name: 'Thank you, Test' })).toBeInViewport()
})
