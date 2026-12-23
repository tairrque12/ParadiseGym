import { expect, test } from '@playwright/test'

test.describe('Lights-on opening', () => {
  test('plays once per session and then gets out of the way', async ({ page }) => {
    await page.goto('/')
    const intro = page.getByTestId('lights-on')
    await expect(intro).toBeVisible()
    await expect(intro).toBeHidden({ timeout: 5000 })

    await page.reload()
    await expect(intro).toBeHidden()
    expect(await page.locator('html').getAttribute('data-lights')).toBeNull()
  })

  for (const input of ['mouse', 'touch'] as const) {
    for (const waitUntil of ['commit', 'load'] as const) {
      test(`a ${input} tap after ${waitUntil} skips it without opening a gym page`, async ({
        browser,
        baseURL,
      }) => {
        const context = await browser.newContext({
          baseURL,
          hasTouch: input === 'touch',
          viewport: { width: 390, height: 844 },
        })
        const page = await context.newPage()
        // Drop the opening's own timer so only the tap can end it
        await page.addInitScript(() => {
          const original = window.setTimeout.bind(window)
          window.setTimeout = ((fn: TimerHandler, ms?: number, ...args: unknown[]) =>
            ms === 2600 ? 0 : original(fn, ms, ...args)) as typeof window.setTimeout
        })
        await page.goto('/', { waitUntil })
        const intro = page.getByTestId('lights-on')
        await expect(intro).toBeVisible()

        // Over the Harlingen door
        if (input === 'touch') await page.touchscreen.tap(200, 600)
        else await page.mouse.click(200, 600)

        await expect(intro).toBeHidden()
        await page.waitForTimeout(1000)
        expect(new URL(page.url()).pathname).toBe('/')

        // The next tap reaches the door as usual
        if (input === 'touch') await page.touchscreen.tap(200, 600)
        else await page.mouse.click(200, 600)
        await expect(page).toHaveURL(/\/harlingen$/)
        await context.close()
      })
    }
  }

  test('never plays with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.getByTestId('lights-on')).toBeHidden()
  })
})
