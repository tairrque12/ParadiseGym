import { test, expect } from '@playwright/test'

test.describe('McAllen now-open note', () => {
  test('lives in the McAllen menu instead of a header row', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/mcallen')

    await expect(page.getByTestId('location-announcement')).toHaveCount(0)
    await expect(page.getByTestId('opening-banner')).toHaveCount(0)
    await page.getByTestId('mobile-menu-button').click()
    await expect(page.getByText('McAllen is now open')).toBeVisible()
    await page.getByRole('dialog').getByRole('link', { name: /harlingen/i }).click()
    await expect(page).toHaveURL(/\/#harlingen$/)
  })
})
