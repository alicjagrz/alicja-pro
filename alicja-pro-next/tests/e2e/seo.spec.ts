import { test, expect } from './helpers'

// Crawlers must be able to read the content and structured data from HTML alone.
test.use({ javaScriptEnabled: false })

test('robots and sitemap expose only the public canonical pages', async ({ request }) => {
  const robots = await request.get('/robots.txt')
  expect(robots.status()).toBe(200)
  expect(robots.headers()['content-type']).toContain('text/plain')
  const rules = await robots.text()
  expect(rules).toMatch(/User-Agent: \*/i)
  expect(rules).toMatch(/^Allow: \/$/m)
  expect(rules).not.toMatch(/^Disallow: \/$/m)
  expect(rules).toContain('Sitemap: https://alicja.pro/sitemap.xml')

  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.status()).toBe(200)
  expect(sitemap.headers()['content-type']).toContain('xml')
  const urls = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
  expect(urls.sort()).toEqual([
    'https://alicja.pro/',
    'https://alicja.pro/alicjadj/',
    'https://alicja.pro/dykelifter',
    'https://alicja.pro/umd/',
  ])
  for (const url of urls) {
    const response = await request.get(new URL(url).pathname)
    expect(response.status()).toBe(200)
    expect(response.headers()['x-robots-tag'] ?? '').not.toContain('noindex')
  }
})

const profileCases = [
  {
    path: '/alicjadj/', heading: 'DJ ALICJA',
    serviceType: 'DJ i oprawa muzyczna',
    scope: 'Warsaw · Poland · Europe',
    areaServed: [
      { '@type': 'City', name: 'Warszawa' },
      { '@type': 'Country', name: 'Polska' },
      { '@type': 'Continent', name: 'Europa' },
    ],
    content: 'HOUSE / DISCO / FUNK',
  },
  {
    path: '/umd/', heading: 'QA ENGINEER',
    serviceType: 'Testowanie oprogramowania i automatyzacja testów E2E',
    scope: 'Worldwide collaboration, preferably remote.',
    areaServed: 'Cały świat',
    content: 'Playwright',
  },
]

for (const { path, heading, serviceType, scope, areaServed, content } of profileCases) {
  test(`${path} describes one profession and its scope without JavaScript`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    await expect(page.getByText(scope, { exact: true })).toBeVisible()
    await expect(page.locator('main')).toContainText(content)
    const scripts = await page.locator('script[type="application/ld+json"]').allTextContents()
    const graph = scripts.flatMap((text) => {
      const data = JSON.parse(text)
      expect(data['@context']).toBe('https://schema.org')
      return data['@graph'] ?? [data]
    }) as Record<string, unknown>[]
    const services = graph.filter((node) => node['@type'] === 'Service')
    expect(services).toHaveLength(1)
    expect(services[0]).toMatchObject({
      '@id': `https://alicja.pro${path}#service`,
      url: `https://alicja.pro${path}`,
      provider: { '@id': 'https://alicja.pro/#alicja' },
      serviceType,
      areaServed,
    })
    expect(graph.find((node) => node['@type'] === 'WebPage')).toMatchObject({
      url: `https://alicja.pro${path}`,
      mainEntity: { '@id': services[0]['@id'] },
      inLanguage: 'pl',
    })
    expect(graph.find((node) => node['@type'] === 'Person')).toMatchObject({
      '@id': 'https://alicja.pro/#alicja',
      name: 'Alicja',
      sameAs: expect.arrayContaining([
        'https://www.instagram.com/himynameisalicja',
        'https://www.linkedin.com/in/alicja-grz/',
        'https://github.com/alicjagrz',
      ]),
    })
    const robotsTags = await page.locator('meta[name="robots"]').evaluateAll((tags) => tags.map((tag) => tag.getAttribute('content')))
    expect(robotsTags.join(' ')).not.toContain('noindex')
  })
}

test('homepage contains only the wordmark and its own metadata without JavaScript', async ({ page, request }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Alicja Pro')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://alicja.pro')
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#000000')
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/ap.svg')
  expect(await (await request.get('/ap.svg')).text()).toContain('<title>AP</title>')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ALICJA PRO')
  await expect(page.locator('body')).toHaveText('ALICJA PRO', { useInnerText: true })
  await expect(page.locator('nav, header, footer, a, button, canvas, img')).toHaveCount(0)
})
