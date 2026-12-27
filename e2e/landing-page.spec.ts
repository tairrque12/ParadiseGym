import { test, expect, type Locator, type Page } from '@playwright/test'

// Scope to the location switcher so address links are not matched.
function locationLink(page: Page, name: RegExp) {
  return page
    .getByRole('navigation', { name: /gym locations/i })
    .first()
    .getByRole('link', { name })
}

async function scrollToSelector(page: Page, selector: string) {
  await page.waitForSelector(selector)
  await page.evaluate((target) => {
    document.querySelector(target)?.scrollIntoView()
  }, selector)
}

async function getBoundingRect(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x, y, width, height }
  })
}

const NAV_SECTIONS = [
  { link: 'Amenities', id: 'amenities' },
  { link: 'Pricing', id: 'pricing' },
  { link: 'Hours', id: 'hours' },
] as const

test.describe('Location chooser home', () => {
  test('renders at 375px mobile viewport without console errors', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1, name: /choose your paradise gym/i })).toBeVisible()
    await expect(page.getByTestId('mobile-action-bar')).toHaveCount(0)

    expect(consoleErrors).toEqual([])
  })

  test('navbar gallery link opens the gallery page from the footer', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/harlingen')

    await page
      .getByRole('navigation', { name: 'Footer' })
      .getByRole('link', { name: 'Gallery', exact: true })
      .click()

    await expect(page).toHaveURL(/\/gallery$/)
    await expect(page.getByRole('heading', { name: /inside paradise gym/i })).toBeVisible()
    await expect(page.locator('#gallery')).toHaveCount(0)
  })

  test('door CTAs navigate to club routes', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')

    await page.getByRole('link', { name: 'Explore Club: Harlingen' }).click()
    await expect(page).toHaveURL(/\/harlingen$/)
    await expect(page.getByTestId('hero-join')).toBeVisible()

    await page.goto('/')
    await page.getByRole('link', { name: 'Explore Club: McAllen' }).click()
    await expect(page).toHaveURL(/\/mcallen$/)
  })

  test('shows price, Explore and Join on both doors on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    const harlingen = page.getByRole('article', { name: 'Harlingen' })
    const mcallen = page.getByRole('article', { name: 'McAllen' })
    await expect(harlingen.getByRole('img')).toBeVisible()
    await expect(mcallen.getByRole('img')).toBeVisible()
    for (const [door, club] of [
      [harlingen, '32265'],
      [mcallen, '32367'],
    ] as const) {
      await expect(door.getByText(/sq ft\. From \$39\.99\/mo \+ tax\./)).toBeVisible()
      await expect(door.getByRole('link', { name: /explore club/i })).toBeVisible()
      await expect(door.getByRole('link', { name: /join online/i })).toHaveAttribute(
        'href',
        new RegExp(`club=${club}`)
      )
    }
    // Both gyms fit on the first screen, even with a phone browser's bars showing
    for (const height of [844, 664]) {
      await page.setViewportSize({ width: 390, height })
      for (const door of [harlingen, mcallen]) {
        await expect(door.getByRole('link', { name: /join online/i })).toBeInViewport({ ratio: 1 })
      }
    }
    await expect(page.getByTestId('mobile-action-bar')).toHaveCount(0)
    await expect(page.getByText('Day Pass', { exact: true })).toHaveCount(0)
    await expect(page.getByText(/abc fitness/i)).toHaveCount(0)
    await expect(page.getByText(/all-club|both gyms/i)).toHaveCount(0)
  })

  test('door opens its club from the photo, not only the button', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    for (const id of ['harlingen', 'mcallen'] as const) {
      const door = page.getByTestId(`chooser-door-${id}`)
      await expect(door).toBeVisible()
      await expect(door.locator('a')).toHaveCount(2)
      await expect(page.getByTestId(`chooser-door-join-${id}`)).toBeInViewport({ ratio: 1 })
      await expect(page.getByTestId(`chooser-door-link-${id}`)).toHaveAttribute(
        'href',
        id === 'harlingen' ? '/harlingen' : '/mcallen'
      )
    }

    // The seam moves aside for the gym under the pointer, and each photo is a link
    const seam = () =>
      page.getByTestId('chooser-seam').evaluate((el) => el.getBoundingClientRect().x)
    for (const [x, path] of [
      [200, '/harlingen'],
      [1240, '/mcallen'],
    ] as const) {
      await page.goto('/')
      await page.mouse.move(720, 20)
      const rest = await seam()
      await page.mouse.move(x, 350)
      if (path === '/harlingen') await expect.poll(seam).toBeGreaterThan(rest + 50)
      else await expect.poll(seam).toBeLessThan(rest - 50)
      await page.mouse.click(x, 350)
      await expect(page).toHaveURL(new RegExp(`${path}$`))
    }
  })
})

test.describe('Harlingen club page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/tour-request', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      })
    })
  })

  test('navbar links scroll to correct sections', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/harlingen')

    for (const { link, id } of NAV_SECTIONS) {
      await page.getByRole('navigation', { name: 'Main' }).getByRole('link', {
        name: link,
        exact: true,
      }).click()

      await expect(page.locator(`#${id}`)).toBeInViewport()
    }
  })

  test('all images have alt text', async ({ page }) => {
    await page.goto('/harlingen')

    const images = page.locator('img')
    const count = await images.count()

    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt')
      expect(alt, `Image ${i} missing alt text`).toBeTruthy()
      expect(alt!.length).toBeGreaterThan(0)
    }
  })

  test('hero specs remain visible under prefers-reduced-motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/harlingen')

    await expect(page.getByText('7,500 Sq Ft', { exact: true })).toBeVisible()
    await expect(page.locator('#amenities img').first()).toBeVisible()
  })

  test('membership CTAs link to Harlingen club registration', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/harlingen')

    const pricingLinks = page.locator('#pricing a[href*="club="]')
    await expect(pricingLinks).toHaveCount(5)

    const count = await pricingLinks.count()
    for (let index = 0; index < count; index++) {
      const link = pricingLinks.nth(index)
      const href = await link.getAttribute('href')
      expect(href).toContain('club=32265')
      expect(href).toContain('utm_source=website')
      expect(href).toContain('utm_medium=cta')
      expect(href).toContain('utm_campaign=harlingen-')
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }

    await expect(page.getByText('Day Pass', { exact: true })).toHaveCount(0)
    await expect(page.getByText('$17.99')).toHaveCount(0)
    await expect(page.getByText(/abc fitness/i)).toHaveCount(0)
  })

  test('Harlingen page keeps club hours and links out to McAllen', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/harlingen')

    await expect(locationLink(page, /harlingen/i)).toHaveAttribute(
      'aria-current',
      'page'
    )
    await expect(locationLink(page, /mcallen/i)).toHaveAttribute(
      'href',
      '/mcallen'
    )

    await expect(page.getByTestId('presale-countdown')).toHaveCount(0)
    await expect(page.getByTestId('grand-opening-note')).toHaveCount(0)
    await expect(
      page.getByRole('heading', { name: /pre-sale membership options/i })
    ).toHaveCount(0)
    await expect(page.getByText(/hours coming soon/i)).toHaveCount(0)
    await expect(page.locator('#hours').getByText('Mon – Fri')).toBeVisible()
  })

  test('pricing section stacks cleanly on mobile viewport', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/harlingen')

    await scrollToSelector(page, '#pricing')

    await expect(page.getByText('Recurring', { exact: true })).toBeVisible()
    await expect(page.getByText('Single Payment', { exact: true })).toBeVisible()
    await expect(page.getByText('12 Month Contract')).toBeVisible()
    await expect(page.getByText('Day Pass', { exact: true })).toHaveCount(0)
    await expect(page.getByText('$17.99')).toHaveCount(0)
    await expect(page.getByText(/\$30 enrollment fee/i).first()).toBeVisible()
  })

  for (const width of [375, 768, 1440] as const) {
    test(`pricing section has no overlapping layout at ${width}px`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/harlingen')

      const pricing = page.locator('#pricing')
      await expect(pricing).toBeVisible()
      await scrollToSelector(page, '#pricing')

      const heading = page.getByRole('heading', { name: /membership options/i })
      const recurringBadge = page.getByText('Recurring', { exact: true })
      const singlePaymentBadge = page.getByText('Single Payment', { exact: true })
      const firstRecurringPrice = pricing.getByText('$39.99').first()
      const firstSinglePaymentPrice = pricing.getByText('$499.99')

      await expect(heading).toBeVisible()
      await expect(recurringBadge).toBeVisible()
      await expect(singlePaymentBadge).toBeVisible()

      const headingBox = await getBoundingRect(heading)
      const recurringBox = await getBoundingRect(recurringBadge)
      const singlePaymentBox = await getBoundingRect(singlePaymentBadge)
      const recurringPriceBox = await getBoundingRect(firstRecurringPrice)
      const singlePaymentPriceBox = await getBoundingRect(firstSinglePaymentPrice)

      expect(headingBox).toBeTruthy()
      expect(recurringBox).toBeTruthy()
      expect(singlePaymentBox).toBeTruthy()
      expect(recurringPriceBox).toBeTruthy()
      expect(singlePaymentPriceBox).toBeTruthy()

      expect(headingBox!.y + headingBox!.height).toBeLessThanOrEqual(
        recurringBox!.y + 2
      )
      expect(recurringBox!.y + recurringBox!.height).toBeLessThanOrEqual(
        recurringPriceBox!.y + 2
      )

      if (width < 900) {
        expect(recurringPriceBox!.y + recurringPriceBox!.height).toBeLessThanOrEqual(
          singlePaymentBox!.y + 2
        )
        expect(singlePaymentBox!.y + singlePaymentBox!.height).toBeLessThanOrEqual(
          singlePaymentPriceBox!.y + 2
        )
      } else {
        expect(singlePaymentBox!.y).toBeGreaterThan(recurringPriceBox!.y)
      }
    })
  }

  for (const width of [375, 768, 1440] as const) {
    test(`hero photo and amenities stay separated at ${width}px`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/harlingen')

      const heroHeading = page.locator('#harlingen').getByRole('heading', { name: /paradise gym/i })
      const amenities = page.locator('#amenities')

      const heroBox = await getBoundingRect(heroHeading)
      const amenitiesBox = await getBoundingRect(amenities)

      expect(heroBox).toBeTruthy()
      expect(amenitiesBox).toBeTruthy()
      expect(heroBox!.y + heroBox!.height).toBeLessThanOrEqual(amenitiesBox!.y + 2)
      await expect(page.locator('#harlingen img.photo-floor')).toBeVisible()
    })
  }

  test('footer lists phone and address without a public email', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/harlingen')

    const footer = page.locator('footer')
    await expect(footer.getByRole('link', { name: '956-990-5277' })).toBeVisible()
    await expect(
      footer.getByText(/6201 FM 106 UNIT 16A, Harlingen, TX 78550/)
    ).toBeVisible()
    await expect(footer.getByText(/gmail\.com/i)).toHaveCount(0)
    await expect(footer.locator('a[href^="mailto:"]')).toHaveCount(0)
  })
})
