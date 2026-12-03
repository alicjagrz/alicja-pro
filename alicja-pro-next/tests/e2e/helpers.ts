import { test as base, expect, type Page } from '@playwright/test'

export const test = base.extend<{ runtimeErrors: void }>({
  runtimeErrors: [async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await use()
    expect(errors, 'Browser runtime errors').toEqual([])
  }, { auto: true }],
})

export { expect }

export async function waitForScene(page: Page) {
  await page.waitForFunction(() => {
    const canvas = document.querySelector('canvas')
    return canvas?.getContext('2d')?.getImageData(0, 0, 1, 1).data[3] === 255
  })
  await page.evaluate(() => document.fonts.ready)
}

export async function playerPosition(page: Page) {
  return page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data
    let x = canvas.width
    let y = canvas.height
    // The character's hair is the only occurrence of this color on the board.
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] === 58 && data[i + 1] === 28 && data[i + 2] === 28) {
        x = Math.min(x, (i / 4) % canvas.width)
        y = Math.min(y, Math.floor(i / 4 / canvas.width))
      }
    }
    return { x: x / 3, y: y / 3 }
  })
}

export async function openGame(page: Page) {
  // Almost stationary bugs make catches repeatable. Unique random values also
  // preserve React's separate event-listener identifiers.
  await page.addInitScript(() => {
    let seed = 0
    Math.random = () => 0.5 + seed++ * 1e-10
  })
  await page.clock.install()
  await page.goto('/umd/')
  await waitForScene(page)
}
