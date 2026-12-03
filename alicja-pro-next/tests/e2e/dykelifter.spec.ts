import { test, expect } from '@playwright/test'
import { faq } from '../../src/app/dykelifter/content'

const route = '/dykelifter/'
const headings = [
  ['pierwsze-kroki', 'pierwsze kroki'],
  ['oferta', 'oferta'],
  ['dla-kogo', 'dla kogo'],
  ['faq', 'faq'],
  ['kontakt', 'zacznij po swojemu!'],
] as const

test('renders Polish content, isolated metadata and the Hevy links', async ({ page, request }) => {
  const response = await page.goto('/dykelifter')
  expect(response?.ok()).toBe(true)
  await expect(page).toHaveTitle('Dyke Lifter')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://alicja.pro/dykelifter')
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Dyke Lifter')
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://alicja.pro/dykelifter')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Trening siłowy dla wszystkich/)
  const icon = page.locator('link[rel="icon"]')
  await expect(icon).toHaveCount(1)
  await expect(icon).toHaveAttribute('href', '/dykelifter/dl.svg')
  const iconResponse = await request.get('/dykelifter/dl.svg')
  expect(iconResponse.headers()['content-type']).toContain('image/svg+xml')
  expect(await iconResponse.text()).toContain('<title>DL</title>')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dyke Lifter')
  await expect(page.locator('#oferta article')).toHaveCount(3)
  await expect(page.locator('#dla-kogo article')).toHaveCount(6)
  await expect(page.locator('#faq details')).toHaveCount(8)
  const links = page.getByRole('link', { name: 'trenuj ze mną', exact: true })
  await expect(links).toHaveCount(2)
  await expect(page.getByText('przejdź do miejsca na krótki formularz kontaktowy Hevy Coach')).toHaveCount(0)
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute('href', 'https://app.hevycoach.com/dykelifter/join')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  }

  await page.goto('/')
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/ap.svg')
  await expect(page).not.toHaveTitle('Dyke Lifter')
})

test('supports keyboard navigation and direct section fragments at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto(route)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Przejdź do treści' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Otwórz menu' })).toBeFocused()
  await page.keyboard.press('Enter')
  const drawer = page.getByRole('dialog', { name: 'Menu nawigacji' })
  await expect(drawer.getByRole('button', { name: 'Zamknij menu' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(drawer.getByRole('link', { name: 'pierwsze kroki' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#pierwsze-kroki$/)
  await expect(page.getByRole('heading', { name: 'pierwsze kroki' })).toBeInViewport()

  for (const [id, heading] of headings) {
    await page.goto(`${route}#${id}`)
    await page.reload()
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeInViewport()
  }
})

for (const [width, height] of [[320, 568], [375, 667], [390, 844], [430, 932], [768, 1024], [820, 1180], [1023, 768], [1024, 768], [1025, 768], [1180, 820], [1280, 800], [1440, 900], [1680, 994], [1920, 1080]]) {
  test(`fits a ${width} × ${height} viewport with usable touch targets`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(route)
    await page.evaluate(() => document.fonts.ready.then(() => undefined))

    const menu = page.getByRole('button', { name: 'Otwórz menu' })
    const header = page.locator('header')
    if (width <= 1024) await menu.click()
    else await expect(menu).toBeHidden()

    const measurements = await page.evaluate(() => {
      const viewport = document.documentElement.clientWidth
      const overflowing = [...document.querySelectorAll('h1, h2, h3, p')].filter((element) => {
        const range = document.createRange()
        range.selectNodeContents(element)
        return [...range.getClientRects()].some(({ left, right }) => left < -1 || right > viewport + 1)
      }).map((element) => element.textContent)
      const targets = [...document.querySelectorAll('nav a, main a, header button, dialog button')].filter((element) => element.getClientRects().length).map((link) => {
        const { width, height } = link.getBoundingClientRect()
        return { width, height }
      })
      return { overflow: document.documentElement.scrollWidth > viewport, overflowing, targets }
    })

    expect(measurements.overflow).toBe(false)
    expect(measurements.overflowing).toEqual([])
    expect(measurements.targets).toHaveLength(width <= 1024 ? 9 : 7)
    expect(await header.evaluate((element) => element.getBoundingClientRect().height)).toBe(62)
    for (const { width, height } of measurements.targets) {
      expect(width).toBeGreaterThanOrEqual(44)
      expect(height).toBeGreaterThanOrEqual(44)
    }
    expect(errors).toEqual([])
  })
}

test('reflows at 200% text size on mobile and tablet', async ({ page }) => {
  await page.goto(route)
  await page.addStyleTag({ content: 'html { font-size: 200%; }' })
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 })
    const fits = await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth)
    expect(fits).toBe(true)
  }
})

test('keeps desktop navigation and training CTA available without moving the hero', async ({ page }) => {
  await page.setViewportSize({ width: 1680, height: 994 })
  await page.goto(route)
  const header = page.locator('header')
  const brand = header.getByRole('link', { name: 'Dyke Lifter' })
  const hero = page.getByRole('heading', { level: 1 })
  const nav = header.getByRole('navigation')
  const floating = page.locator('[data-visible]').getByRole('link', { name: 'trenuj ze mną' })
  const heroFont = await hero.evaluate((element) => {
    const { fontFamily, fontWeight } = getComputedStyle(element)
    return { fontFamily, fontWeight }
  })
  const navBounds = await nav.boundingBox()
  await expect(brand).toBeHidden()
  await expect(floating).toBeHidden()

  await page.evaluate(() => window.scrollTo(0, 410))
  await expect(brand).toBeVisible()
  expect(await brand.evaluate((element) => {
    const { fontFamily, fontWeight } = getComputedStyle(element)
    return { fontFamily, fontWeight }
  })).toEqual(heroFont)
  expect(await nav.boundingBox()).toEqual(navBounds)
  await expect(floating).toBeHidden()

  await nav.getByRole('link', { name: 'oferta' }).click()
  await expect(floating).toBeVisible()
  await expect(floating).toHaveAttribute('href', 'https://app.hevycoach.com/dykelifter/join')
  const offers = page.locator('#oferta article')
  await expect(page.locator('#oferta')).not.toContainText(/\d+\s*zł/)
  const layout = await offers.evaluateAll((cards) => cards.map((card) => ({
    height: card.getBoundingClientRect().height,
    descriptionTop: card.lastElementChild?.getBoundingClientRect().top,
  })))
  expect(layout).toEqual(Array(3).fill(layout[0]))
  await expect(page.getByText('02 / wybór')).toHaveCount(0)

  await brand.click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await expect(brand).toBeHidden()
  await expect(floating).toBeHidden()
})

test('expands mobile training CTA before navigating and collapses on outside tap or Escape', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  try {
    await page.goto(`${route}#oferta`)
    const floating = page.locator('[data-visible]')
    const toggle = floating.locator('button')
    const link = floating.getByRole('link', { name: 'trenuj ze mną' })
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(link).toBeHidden()
    const dot = await toggle.boundingBox()
    expect(dot?.width).toBeGreaterThanOrEqual(44)
    expect(dot?.height).toBeGreaterThanOrEqual(44)
    await toggle.tap()
    await expect(page).toHaveURL(/#oferta$/)
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(link).toHaveAttribute('href', 'https://app.hevycoach.com/dykelifter/join')
    const pill = await link.boundingBox()
    expect(pill!.x + pill!.width).toBeCloseTo(dot!.x + dot!.width, 0)
    expect(dot?.width).toBe(52)

    await page.touchscreen.tap(20, 200)
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.focus()
    await page.keyboard.press('Enter')
    await expect(link).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toBeFocused()
  } finally {
    await page.close()
  }
})


test('locks background scroll, traps focus and restores the CTA when the drawer closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${route}#oferta`)
  await page.evaluate(() => document.fonts.ready)

  const trigger = page.getByRole('button', { name: 'Otwórz menu' })
  const drawer = page.getByRole('dialog', { name: 'Menu nawigacji' })
  const close = drawer.getByRole('button', { name: 'Zamknij menu' })
  const floating = page.locator('[data-visible]')
  const toggle = floating.locator('button')
  const root = page.locator('html')
  const initialOverflow = await root.evaluate((element) => getComputedStyle(element).overflowY)
  const scrollY = () => page.evaluate(() => window.scrollY)

  await expect(floating).toHaveAttribute('data-visible', 'true')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  const position = await scrollY()

  await trigger.click()
  await expect(drawer).toBeVisible()
  await expect(page.locator('header button')).toHaveAttribute('aria-expanded', 'true')
  await expect(close).toBeFocused()
  await expect(root).toHaveCSS('overflow-y', 'hidden')
  await expect(floating).toHaveAttribute('data-visible', 'false')

  await page.mouse.move(20, 200)
  await page.mouse.wheel(0, 400)
  // Wheel input can scroll asynchronously after Playwright dispatches it.
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  }))
  expect(Math.abs(await scrollY() - position), 'scroll remains locked behind the drawer').toBeLessThanOrEqual(1)

  await page.keyboard.press('Shift+Tab')
  await expect(drawer.getByRole('link', { name: 'kontakt' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(close).toBeFocused()
  await page.keyboard.press('Escape')

  await expect(drawer).toBeHidden()
  await expect(trigger).toBeFocused()
  await expect(root).toHaveCSS('overflow-y', initialOverflow)
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(Math.abs(await scrollY() - position), 'closing restores the previous scroll position').toBeLessThanOrEqual(1)

  await page.mouse.wheel(0, 400)
  await expect.poll(scrollY, { message: 'the page scrolls again after closing the drawer' }).toBeGreaterThan(position + 1)
})

test('dismisses the drawer via backdrop, close button and desktop resize', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(route)

  const trigger = page.getByRole('button', { name: 'Otwórz menu' })
  const drawer = page.getByRole('dialog', { name: 'Menu nawigacji' })

  await trigger.click()
  const bounds = await drawer.boundingBox()
  expect(bounds).not.toBeNull()
  await page.mouse.click(bounds!.x / 2, 200)
  await expect(drawer).toBeHidden()
  await expect(trigger).toBeFocused()

  await trigger.click()
  await drawer.getByRole('button', { name: 'Zamknij menu' }).click()
  await expect(drawer).toBeHidden()
  await expect(trigger).toBeFocused()

  await trigger.click()
  await expect(drawer).toBeVisible()
  await page.setViewportSize({ width: 1025, height: 844 })
  await expect(drawer).toBeHidden()
  await expect(page.locator('header nav a').first()).toBeFocused()
  await expect(page.locator('html')).not.toHaveCSS('overflow-y', 'hidden')
})

test('marks the active section in the drawer after using a navigation link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(route)
  await page.evaluate(() => document.fonts.ready)

  const trigger = page.getByRole('button', { name: 'Otwórz menu' })
  const drawer = page.getByRole('dialog', { name: 'Menu nawigacji' })
  const offer = drawer.getByRole('link', { name: 'oferta' })
  await trigger.click()
  await offer.click()
  await expect(page).toHaveURL(/#oferta$/)
  await expect(page.getByRole('heading', { name: 'oferta', exact: true })).toBeInViewport()

  await trigger.click()
  await expect(offer).toHaveAttribute('aria-current', 'location')
})


for (const [width, height] of [[1680, 994], [820, 1180], [390, 844]]) {
  test(`FAQ answers toggle independently at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto(`${route}#faq`)
    const items = page.locator('#faq details')
    await expect(items).toHaveCount(faq.length)
    await expect(page.locator('#faq details[open]')).toHaveCount(0)

    for (const [index, [question, answer]] of faq.entries()) {
      const item = items.nth(index)
      await expect(item.locator('summary')).toHaveText(question)
      await expect(item.locator('p')).toHaveText(answer)
      await expect(item.locator('p')).toBeHidden()
    }

    const first = items.nth(0)
    const second = items.nth(1)
    await first.locator('summary').click()
    await expect(first.locator('p')).toBeVisible()
    await second.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('#faq details[open]')).toHaveCount(2)
    await expect(first.locator('p')).toBeVisible()
    await expect(second.locator('p')).toBeVisible()
    await page.keyboard.press('Space')
    await expect(second.locator('p')).toBeHidden()
    await expect(first.locator('p')).toBeVisible()
    await first.locator('summary').click()
    await expect(page.locator('#faq details[open]')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  })
}
