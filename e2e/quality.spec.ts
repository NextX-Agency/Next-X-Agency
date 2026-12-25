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

test('comparison controls visibly switch the original and proposed interfaces', async ({
  page,
}) => {
  await page.goto('/examples/ux-ui-design')
  await page.getByRole('button', { name: 'Original', exact: true }).click()
  await expect(page.locator('[data-comparison="original"]')).toBeVisible()
  await expect(page.locator('[data-comparison="proposed"]')).toBeHidden()
  await page.getByRole('button', { name: 'Proposed', exact: true }).click()
  await expect(page.locator('[data-comparison="original"]')).toBeHidden()
  await expect(page.locator('[data-comparison="proposed"]')).toBeVisible()
  await page.getByRole('slider').focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('[data-comparison="original"]')).toBeVisible()
  await expect(page.locator('[data-comparison="proposed"]')).toBeVisible()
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
  await expect(page.locator('main a[href="/portfolio"]').first()).toBeVisible()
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
  await page.locator('main a[href="#/nanga"]').click()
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
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2 products in Laptops')
  await expect(page.getByRole('heading', { name: 'Orion 14 laptop' })).toBeInViewport()

  await page.getByRole('searchbox').fill('vector')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('1 product')
  for (let i = 0; i < 4; i++) {
    await page.getByRole('button', { name: /^Add Vector/ }).click()
    await expect(page.getByRole('dialog').getByRole('combobox')).toHaveValue(String(Math.min(i + 1, 2)))
    if (i < 3) await page.keyboard.press('Escape')
  }
  await page.getByRole('button', { name: /^Order, pay/ }).click()
  await page.getByRole('link', { name: 'Follow my orders' }).click()
  await expect(page.locator('main article').first()).toContainText('2 × Vector 34 monitor')

  // Typing in the search on another page brings the products back.
  await page.getByRole('searchbox').fill('usb')
  await expect(page.locator('main h1')).toContainText('for “usb”')
})

test('demo pages open at the top and going back returns to the same place', async ({ page }) => {
  await page.goto('/examples/portfolio-website')
  await page.locator('main a[href="#/mara"]').scrollIntoViewIfNeeded()
  const place = await page.evaluate(() => scrollY)
  expect(place).toBeGreaterThan(100)
  await page.locator('main a[href="#/mara"]').click()
  await expect(page.locator('main h1')).toHaveText('Mara')
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await page.goBack()
  await expect.poll(async () => Math.abs((await page.evaluate(() => scrollY)) - place)).toBeLessThan(5)

  // A link to the page you are already on still takes you to its top.
  await page.goto('/examples/service-website')
  await page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Home' }).click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

test('the dentist confirms a booking where you can see it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/examples/service-website#/contact')
  await page.getByRole('button', { name: 'Tue 14:30' }).click()
  await page.getByRole('combobox').selectOption('Filling')
  await page.getByLabel('Name').fill('Test')
  await page.getByLabel('Phone or WhatsApp').fill('000')
  await page.getByRole('button', { name: 'Book Tue 14:30' }).click()
  await expect(page.getByRole('heading', { name: 'Tue 14:30 is set aside for you' })).toBeInViewport()
})
