import { test, expect, type Locator, type Page } from '@playwright/test'

function locationLink(page: Page, name: RegExp) {
  return page
    .getByRole('navigation', { name: /gym locations/i })
    .getByRole('link', { name })
}

async function getBoundingRect(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x, y, width, height }
  })
}

test.describe('McAllen page', () => {
  test('is reachable from the homepage door', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')

    await page.getByRole('link', { name: 'Explore Club: McAllen' }).click()

    await expect(page).toHaveURL(/\/mcallen$/)
    await expect(
      page.getByRole('heading', { level: 1, name: /paradise gym mcallen/i })
    ).toBeVisible()
    await expect(locationLink(page, /mcallen/i)).toHaveAttribute(
      'aria-current',
      'page'
    )
  })

  test('is reachable from the nav location switcher and links back to Harlingen', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/gallery')

    await locationLink(page, /mcallen/i).click()
    await expect(page).toHaveURL(/\/mcallen$/)

    await locationLink(page, /harlingen/i).click()
    await expect(page).toHaveURL(/\/harlingen$/)
    await expect(page.getByTestId('hero-join')).toHaveText('Join Harlingen online')
    await expect(page.getByRole('heading', { name: 'Week Pass' })).toBeVisible()
  })

  test('shows McAllen-specific content and now-open messaging', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/mcallen')

    await expect(page.getByTestId('mcallen-opening')).toContainText(/now open/i)
    await expect(page.getByText(/pre-?sale/i)).toHaveCount(0)
    await expect(page.getByText(/grand opening date — coming soon/i)).toHaveCount(0)

    await expect(page.getByTestId('presale-countdown')).toHaveCount(0)
    await expect(page.getByText(/opening in/i)).toHaveCount(0)

    await expect(page.getByTestId('hero-join')).toHaveAttribute('href', /club=32367/)
    await expect(page.locator('img.photo-floor').first()).toBeVisible()

    await expect(page.locator('#hours').getByText('Mon – Fri')).toBeVisible()
    await expect(page.locator('#hours').getByText('5am – Midnight').first()).toBeVisible()
    await expect(page.locator('#hours').getByText('Saturday')).toBeVisible()
    await expect(page.locator('#hours').getByText('8am – 8pm')).toBeVisible()
    await expect(page.locator('#hours').getByText('Sunday')).toBeVisible()
    await expect(page.locator('#hours').getByText('9am – 5pm')).toBeVisible()
    await expect(
      page.locator('#hours').getByText('1001 N. Jackson Road, McAllen, TX 78501')
    ).toBeVisible()
    await expect(page.getByRole('contentinfo').getByRole('link', { name: '956-328-5077' })).toBeVisible()
    await expect(page.getByText('Day Pass', { exact: true })).toHaveCount(0)
    await expect(page.getByText('6201 FM 106')).toHaveCount(0)
  })

  test('section nav stays on the McAllen page', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/mcallen')

    const nav = page.getByRole('navigation', { name: 'Main' })
    await nav.getByRole('link', { name: 'Pricing' }).click()
    await expect(page).toHaveURL(/\/mcallen#pricing$/)
    await expect(page.locator('#pricing')).toBeInViewport()

    await nav.getByRole('link', { name: 'Hours' }).click()
    await expect(page).toHaveURL(/\/mcallen#hours$/)
    await expect(page.locator('#hours')).toBeInViewport()
  })

  test('puts amenities after the hero, then membership', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/mcallen')

    const sectionIds = await page.evaluate(() =>
      Array.from(document.querySelectorAll('main > section')).map(
        (section) => section.id
      )
    )
    expect(sectionIds[1]).toBe('amenities')
    expect(sectionIds[2]).toBe('pricing')

    const pricingLinks = page.locator('#pricing a[href*="club="]')
    await expect(pricingLinks).toHaveCount(5)

    for (const href of await pricingLinks.all()) {
      await expect(href).toHaveAttribute(
        'href',
        /club=32367.*utm_source=website.*utm_campaign=mcallen-/
      )
      await expect(href).toHaveAttribute('target', '_blank')
    }
  })

  test('renders cleanly at 375px with prices prominent', async ({ page }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/mcallen')

    await page.getByTestId('mobile-menu-button').click()
    await expect(locationLink(page, /mcallen/i)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('mcallen-opening')).toBeVisible()

    const cards = page.locator('#pricing a[href*="club="]')
    await expect(cards).toHaveCount(5)

    let previousBottom = 0
    for (let index = 0; index < 5; index++) {
      const card = cards.nth(index)
      const box = await getBoundingRect(card)

      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(375)
      expect(box.y).toBeGreaterThanOrEqual(previousBottom - 2)
      previousBottom = box.y + box.height
    }

    const priceSize = await page
      .locator('#pricing')
      .getByText('$39.99')
      .first()
      .evaluate((element) => parseFloat(getComputedStyle(element).fontSize))
    expect(priceSize).toBeGreaterThanOrEqual(30)

    const documentWidth = await page.evaluate(
      () => document.documentElement.scrollWidth
    )
    expect(documentWidth).toBeLessThanOrEqual(375)
    expect(consoleErrors).toEqual([])
  })
})
