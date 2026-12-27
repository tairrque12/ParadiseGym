import { test, expect, type Page } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const SCREENSHOT_DIR = 'test-results/paradise-slice4-qa'

const ROUTES = ['/', '/harlingen', '/mcallen', '/gallery'] as const

const FORBIDDEN = [
  'Grand Opening Nov 28',
  'Nov 28',
  'Grand Opening',
  'ABC Fitness',
  'abcfitness',
  '$17.99',
  'All-Club',
  'Both Gyms',
] as const

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
] as const

async function waitForSettled(page: Page) {
  await page.waitForLoadState('networkidle')
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve(null)))
    )
  })
  await page.waitForTimeout(400)
}

async function visibleText(page: Page) {
  return page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const chunks: string[] = []
    let node = walker.nextNode()
    while (node) {
      const parent = node.parentElement
      if (
        parent &&
        getComputedStyle(parent).display !== 'none' &&
        getComputedStyle(parent).visibility !== 'hidden'
      ) {
        const text = node.textContent?.trim()
        if (text) chunks.push(text)
      }
      node = walker.nextNode()
    }
    return chunks.join(' ')
  })
}

async function assertNoOverflow(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
}

async function assertNoForbiddenCopy(page: Page) {
  const text = await visibleText(page)
  for (const phrase of FORBIDDEN) {
    expect(text.toLowerCase()).not.toContain(phrase.toLowerCase())
  }
}

async function assertGalleryH1Clearance(page: Page) {
  const gap = await page.evaluate(() => {
    const heading = document.getElementById('gallery-heading')
    const header = document.querySelector('header')
    if (!heading || !header) return null
    const headingTop = heading.getBoundingClientRect().top
    const headerBottom = header.getBoundingClientRect().bottom
    return {
      headingTop,
      headerBottom,
      clearance: headingTop - headerBottom,
    }
  })
  expect(gap).not.toBeNull()
  expect(gap!.headingTop).toBeGreaterThanOrEqual(gap!.headerBottom)
  expect(gap!.clearance).toBeGreaterThan(0)
}

async function assertValidNavAndCtas(page: Page, route: (typeof ROUTES)[number]) {
  const hrefs = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]')).map(
      (a) => a.getAttribute('href') || ''
    )
  )

  for (const href of hrefs) {
    if (!href || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:')) {
      continue
    }
    if (href.startsWith('http')) {
      if (href.includes('abcfitness.com') || href.includes('onlinejoin')) {
        expect(
          href.includes('club=32265') || href.includes('club=32367'),
          `join link missing club id: ${href}`
        ).toBe(true)
      }
      continue
    }
    const pathOnly = href.split('#')[0] || '/'
    expect(
      ['/', '/harlingen', '/mcallen', '/gallery', '/privacy'].includes(pathOnly) ||
        pathOnly.startsWith('/harlingen') ||
        pathOnly.startsWith('/mcallen') ||
        pathOnly.startsWith('/gallery'),
      `unexpected internal href: ${href}`
    ).toBe(true)
  }

  if (route === '/gallery') {
    for (const club of ['32265', '32367']) {
      expect(hrefs.some((href) => href.includes(`club=${club}`))).toBe(true)
    }
    expect(hrefs).toEqual(expect.arrayContaining(['/harlingen', '/mcallen']))
  }

  if (route === '/harlingen') {
    const joinLinks = hrefs.filter(
      (h) => h.includes('club=') || h.includes('onlinejoin')
    )
    if (joinLinks.length > 0) {
      for (const link of joinLinks) {
        expect(link).toContain('club=32265')
      }
    }
  }

  if (route === '/mcallen') {
    const joinLinks = hrefs.filter(
      (h) => h.includes('club=') || h.includes('onlinejoin')
    )
    expect(joinLinks.length).toBeGreaterThan(0)
    for (const link of joinLinks) {
      expect(link).toContain('club=32367')
    }
  }

  if (route === '/') {
    await expect(page.getByTestId('chooser-door-harlingen')).toBeVisible()
    await expect(page.getByTestId('chooser-door-mcallen')).toBeVisible()
    await expect(page.getByTestId('chooser-door-link-harlingen')).toHaveAttribute(
      'href',
      '/harlingen'
    )
    await expect(page.getByTestId('chooser-door-link-mcallen')).toHaveAttribute(
      'href',
      '/mcallen'
    )

    if (page.viewportSize()?.width === 1440) {
      const harlingen = page.getByTestId('chooser-door-harlingen')
      await harlingen.hover()
      await page.waitForTimeout(450)
      const width = await harlingen.evaluate((el) => el.getBoundingClientRect().width)
      expect(width).toBeGreaterThan(760)
    }
  }

  if (route === '/gallery') {
    const photos = page.locator('img.photo-floor')
    await expect(photos.first()).toBeVisible()
    expect(await photos.count()).toBeGreaterThanOrEqual(5)

    const navStyles = await page.locator('header').evaluate((el) => {
      const styles = getComputedStyle(el)
      return {
        backgroundColor: styles.backgroundColor,
        backdropFilter: styles.backdropFilter,
      }
    })
    expect(navStyles.backgroundColor).toMatch(/rgba?\(11,\s*11,\s*12(?:,\s*1)?\)/)
    expect(navStyles.backdropFilter === 'none' || !navStyles.backdropFilter).toBe(
      true
    )
  }
}

test.describe('Equinox Slice 4 — gallery polish & 4-route regression', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
  })

  for (const size of VIEWPORTS) {
    for (const route of ROUTES) {
      test(`${route} regression at ${size.width}x${size.height}`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.setViewportSize(size)
        await page.goto(route, { waitUntil: 'networkidle' })
        await waitForSettled(page)

        await assertNoOverflow(page)
        await assertNoForbiddenCopy(page)
        await assertValidNavAndCtas(page, route)

        if (route === '/gallery') {
          await assertGalleryH1Clearance(page)
        }
      })
    }
  }

  test('captures gallery + 4-route QA screenshots', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })

    const galleryShots = [
      {
        file: 'gallery-390.png',
        size: { width: 390, height: 844 },
        fullPage: true,
      },
      {
        file: 'gallery-1440.png',
        size: { width: 1440, height: 900 },
        fullPage: true,
      },
      {
        file: 'gallery-top-390.png',
        size: { width: 390, height: 844 },
        fullPage: false,
      },
      {
        file: 'gallery-top-1440.png',
        size: { width: 1440, height: 900 },
        fullPage: false,
      },
    ] as const

    for (const shot of galleryShots) {
      await page.setViewportSize(shot.size)
      await page.goto('/gallery', { waitUntil: 'networkidle' })
      await waitForSettled(page)
      await assertGalleryH1Clearance(page)

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, shot.file),
        fullPage: shot.fullPage,
      })
      expect(fs.existsSync(path.join(SCREENSHOT_DIR, shot.file))).toBe(true)
    }

    const regressionShots = [
      { route: '/', file: 'home-1440.png' },
      { route: '/harlingen', file: 'harlingen-1440.png' },
      { route: '/mcallen', file: 'mcallen-1440.png' },
    ] as const

    for (const shot of regressionShots) {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(shot.route, { waitUntil: 'networkidle' })
      await waitForSettled(page)
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, shot.file),
        fullPage: true,
      })
      expect(fs.existsSync(path.join(SCREENSHOT_DIR, shot.file))).toBe(true)
    }
  })
})
