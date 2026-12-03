import { readFile, access } from 'node:fs/promises'
import { test, expect, waitForScene } from './helpers'

const routes = [
  { path: '/alicjadj/', title: 'DJ Alicja — Warszawa, Polska i Europa | Open format' },
  { path: '/umd/', title: 'Alicja — Testerka oprogramowania | QA Engineer zdalnie' },
]

for (const width of [320, 375, 768, 1280]) {
  for (const { path } of routes) {
    test(`${path} fits ${width}px and respects reduced motion`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.clock.install()
      await page.goto(path)
      await waitForScene(page)
      const layout = await page.evaluate(() => {
        const canvas = document.querySelector('canvas')!
        const bounds = canvas.getBoundingClientRect()
        return {
          viewport: innerWidth,
          scroll: document.documentElement.scrollWidth,
          ratio: bounds.width / bounds.height,
          expectedRatio: canvas.width / canvas.height,
          font: getComputedStyle(document.querySelector('main')!).fontFamily,
        }
      })
      expect(layout.scroll).toBe(layout.viewport)
      expect(layout.ratio).toBeCloseTo(layout.expectedRatio, 2)
      expect(layout.font).toContain('Press Start')
      const frame = await page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
      await page.clock.runFor(300)
      expect(await page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())).toBe(frame)
    })
  }
}

for (const { path, title } of routes) {
  test(`${path} has contact links and its own metadata`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(page).toHaveTitle(title)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://alicja.pro${path}`)
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `https://alicja.pro${path}`)
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/)
    if (path === '/umd/') {
      await expect(page.getByRole('link', { name: /LINKEDIN/ })).toHaveAttribute('href', 'https://www.linkedin.com/in/alicja-grz/')
      await expect(page.getByRole('link', { name: /GITHUB/ })).toHaveAttribute('href', 'https://github.com/alicjagrz')
      await expect(page.getByRole('region', { name: 'CONTACT', exact: true }).getByRole('link')).toHaveCount(2)
    } else {
      await expect(page.getByRole('link', { name: /INSTAGRAM/ })).toHaveAttribute(
        'href', 'https://www.instagram.com/himynameisalicja?psln=aW1xbGk5dWtmMGlv&utm_source=qr',
      )
      await expect(page.getByRole('link', { name: /hello@alicja.pro/ })).toHaveAttribute('href', 'mailto:hello@alicja.pro')
    }
    await page.reload()
    await waitForScene(page)
    await expect(page).toHaveTitle(title)
  })
}

test('profile back links return to the homepage on the static export', async ({ page }) => {
  for (const { path } of routes) {
    await page.goto(path)
    await expect(page.locator('h1')).toBeVisible()
    await page.getByRole('link', { name: '◀ BACK' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('heading', { name: 'ALICJA PRO' })).toBeVisible()
  }
})

for (const [width, height] of [[1440, 900], [820, 1180], [390, 844], [844, 390], [320, 568]]) {
  test(`centres the homepage wordmark at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const wordmark = page.getByRole('heading', { name: 'ALICJA PRO', level: 1 })
    await expect(wordmark).toBeVisible()
    const bounds = await wordmark.boundingBox()
    expect(bounds!.x + bounds!.width / 2).toBeCloseTo(width / 2, 0)
    expect(bounds!.y + bounds!.height / 2).toBeCloseTo(height / 2, 0)
    expect(bounds!.x).toBeGreaterThan(0)
    expect(bounds!.y).toBeGreaterThan(0)
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([width, height])
    await expect(page.locator('main')).toHaveCSS('background-color', 'rgb(0, 0, 0)')
    await expect(wordmark).toHaveCSS('border-top-color', 'rgb(230, 0, 0)')
    await expect(wordmark).toHaveCSS('color', 'rgb(255, 255, 255)')
  })
}

test('static routes redirect correctly and missing paths return 404', async ({ request }) => {
  for (const path of ['/alicjadj', '/umd']) {
    const response = await request.get(path, { maxRedirects: 0 })
    expect([301, 302, 307, 308]).toContain(response.status())
    expect(response.headers().location).toBe(`${path}/`)
  }
  expect((await request.get('/does-not-exist/')).status()).toBe(404)
  // GitHub Pages reads these files from the exported artifact, not over HTTP.
  expect(await readFile('out/CNAME', 'utf8')).toMatch(/^alicja\.pro\s*$/)
  await access('out/.nojekyll')
})
