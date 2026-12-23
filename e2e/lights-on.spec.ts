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

  test('a tap skips it without opening a gym page', async ({ page }) => {
    await page.goto('/', { waitUntil: 'commit' })
    await expect(page.getByTestId('lights-on')).toBeVisible()
    await page.mouse.click(300, 600)
    await expect(page.getByTestId('lights-on')).toBeHidden({ timeout: 300 })
    await page.waitForTimeout(300)
    await expect(page).toHaveURL(/\/$/)
  })

  test('never plays with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.getByTestId('lights-on')).toBeHidden()
  })
})
