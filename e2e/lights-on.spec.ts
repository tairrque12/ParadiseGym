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

  for (const [name, moves, startsPage] of [
    ['a tap that wobbles', [2, 4], false],
    ['a swipe', [40, 120, 220], true],
  ] as const) {
    test(`${name} skips it without opening a gym page`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        hasTouch: true,
        isMobile: true,
        viewport: { width: 390, height: 844 },
      })
      const page = await context.newPage()
      await page.addInitScript(() => {
        const original = window.setTimeout.bind(window)
        window.setTimeout = ((fn: TimerHandler, ms?: number, ...args: unknown[]) =>
          ms === 2600 ? 0 : original(fn, ms, ...args)) as typeof window.setTimeout
      })
      await page.goto('/')
      const intro = page.getByTestId('lights-on')
      await expect(intro).toBeVisible()

      const cdp = await context.newCDPSession(page)
      const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
        cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: y === undefined ? [] : [{ x: 200, y }],
        })
      await touch('touchStart', 600)
      for (const move of moves) {
        await touch('touchMove', 600 - move)
        // iOS reports small moves that Chromium filters out, so send one directly
        await page.evaluate(() =>
          document
            .elementFromPoint(200, 600)!
            .dispatchEvent(new Event('touchmove', { bubbles: true }))
        )
      }
      await touch('touchEnd')

      await expect(intro).toBeHidden()
      await page.waitForTimeout(1000)
      expect(new URL(page.url()).pathname).toBe('/')
      if (startsPage) expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
      await context.close()
    })
  }

  test('never plays with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.getByTestId('lights-on')).toBeHidden()
  })
})
