import { test, expect, type Page } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const SCREENSHOT_DIR =
  '/cursor/stores/bot/paradise-gym-equinox/slice2-screenshots'

const FORBIDDEN = [
  'All-Club',
  'Both Gyms',
  'ABC Fitness',
  'abcfitness',
  'Day Pass',
  'contract',
  'month',
  '$',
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
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth)
}

async function assertLuxuryPhotosLoaded(page: Page) {
  await page.evaluate(async () => {
    await Promise.all(
      Array.from(document.images).map((img) => {
        if (img.complete) return Promise.resolve()
        return new Promise<void>((resolve) => {
          img.addEventListener('load', () => resolve(), { once: true })
          img.addEventListener('error', () => resolve(), { once: true })
        })
      })
    )
  })

  const photoStats = await page.evaluate(() => {
    const photos = Array.from(
      document.querySelectorAll<HTMLImageElement>('img.photo-luxury, .photo-luxury img')
    )
    // Next/Image may put class on the img itself
    const doorImgs = Array.from(
      document.querySelectorAll<HTMLImageElement>('#locations article img, main article img')
    )
    const imgs = photos.length > 0 ? photos : doorImgs
    return imgs.map((img) => ({
      src: img.currentSrc || img.src,
      naturalWidth: img.naturalWidth,
      className: img.className,
    }))
  })

  expect(photoStats.length).toBeGreaterThanOrEqual(2)
  for (const photo of photoStats) {
    expect(photo.naturalWidth, `broken image ${photo.src}`).toBeGreaterThan(0)
    expect(photo.className).toContain('photo-luxury')
  }
}

async function assertTapTargets(page: Page) {
  const undersized = await page.evaluate(() => {
    const selectors = [
      'header a',
      'header button',
      '[data-testid="location-switcher"] a',
      '#locations a',
      'main article a',
      '.chooser-intro a',
    ]
    const nodes = selectors.flatMap((selector) =>
      Array.from(document.querySelectorAll<HTMLElement>(selector))
    )
    const seen = new Set<HTMLElement>()
    const bad: string[] = []

    for (const node of nodes) {
      if (seen.has(node)) continue
      seen.add(node)
      const style = getComputedStyle(node)
      if (style.display === 'none' || style.visibility === 'hidden') continue
      const rect = node.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      if (rect.height < 44 || rect.width < 44) {
        bad.push(
          `${node.tagName.toLowerCase()}:${(node.textContent || node.getAttribute('aria-label') || '').trim().slice(0, 40)} ${Math.round(rect.width)}x${Math.round(rect.height)}`
        )
      }
    }
    return bad
  })
  expect(undersized).toEqual([])
}

async function assertNoForbiddenCopy(page: Page) {
  const text = await visibleText(page)
  for (const phrase of FORBIDDEN) {
    expect(text.toLowerCase()).not.toContain(phrase.toLowerCase())
  }
}

test.describe('Equinox Slice 2 QA', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
  })

  for (const width of [390, 1440] as const) {
    const height = width === 390 ? 844 : 900

    test(`chooser passes QA at ${width}px`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.setViewportSize({ width, height })
      await page.goto('/', { waitUntil: 'networkidle' })
      await waitForSettled(page)

      await expect(
        page.getByRole('heading', { level: 1, name: /choose your paradise gym/i })
      ).toBeVisible()
      await expect(page.getByTestId('mobile-action-bar')).toHaveCount(0)

      await assertNoOverflow(page)
      await assertLuxuryPhotosLoaded(page)
      await assertTapTargets(page)
      await assertNoForbiddenCopy(page)
    })
  }

  test('door CTAs navigate with 200 OK', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/', { waitUntil: 'networkidle' })
    await waitForSettled(page)

    await page.getByRole('link', { name: /choose harlingen/i }).click()
    await expect(page).toHaveURL(/\/harlingen$/)
    expect((await page.request.get('/harlingen')).status()).toBe(200)

    await page.goto('/', { waitUntil: 'networkidle' })
    await waitForSettled(page)

    await page.getByRole('link', { name: /choose mcallen/i }).click()
    await expect(page).toHaveURL(/\/mcallen$/)
    expect((await page.request.get('/mcallen')).status()).toBe(200)
  })

  test('captures fresh Playwright screenshots for review', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })

    const shots: Array<{
      pathName: string
      file: string
      size: { width: number; height: number }
      fullPage?: boolean
    }> = [
      {
        pathName: '/',
        file: 'chooser-390.png',
        size: { width: 390, height: 844 },
        fullPage: true,
      },
      {
        pathName: '/',
        file: 'chooser-1440.png',
        size: { width: 1440, height: 900 },
        fullPage: true,
      },
      {
        pathName: '/harlingen',
        file: 'harlingen-390.png',
        size: { width: 390, height: 844 },
        fullPage: false,
      },
    ]

    for (const shot of shots) {
      await page.setViewportSize(shot.size)
      await page.goto(shot.pathName, { waitUntil: 'networkidle' })
      await waitForSettled(page)
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, shot.file),
        fullPage: shot.fullPage ?? false,
      })
      expect(fs.existsSync(path.join(SCREENSHOT_DIR, shot.file))).toBe(true)
    }
  })
})
