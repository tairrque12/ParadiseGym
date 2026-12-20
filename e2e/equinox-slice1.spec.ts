import { test, expect, type Page } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const SCREENSHOT_DIR =
  '/cursor/stores/bot/paradise-gym-equinox/slice1-screenshots'

const FORBIDDEN = [
  'All-Club',
  'Both Gyms',
  '$17.99',
  'ABC Fitness',
  'abcfitness',
] as const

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

async function assertNoBrokenImages(page: Page) {
  await page.evaluate(async () => {
    const height = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight
    )
    for (let y = 0; y < height; y += Math.max(window.innerHeight / 2, 200)) {
      window.scrollTo(0, y)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
    }
    window.scrollTo(0, 0)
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

  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => {
        const src = img.currentSrc || img.getAttribute('src') || ''
        if (!src || src.startsWith('data:')) return false
        return img.naturalWidth === 0
      })
      .map((img) => img.currentSrc || img.src)
  )
  expect(broken).toEqual([])
}

async function assertTapTargets(page: Page) {
  const undersized = await page.evaluate(() => {
    const selectors = [
      'header a',
      'header button',
      '[data-testid="location-switcher"] a',
      '[data-testid="mobile-action-bar"] a',
      '[data-testid="mobile-action-bar"] button',
      '[data-hero-cta] a',
      '[data-hero-cta] button',
      '#pricing a',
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

async function assertBottomBarDoesNotCoverPlanCtas(page: Page) {
  const pricing = page.locator('#pricing a').first()
  if ((await pricing.count()) === 0) return

  await pricing.scrollIntoViewIfNeeded()
  await page.waitForTimeout(200)

  const bar = page.getByTestId('mobile-action-bar')
  const barVisible = (await bar.count()) > 0 && (await bar.isVisible())
  if (!barVisible) {
    // Bar intentionally hidden over pricing — still require content padding room.
    const paddingBottom = await page.locator('footer').evaluate((el) =>
      parseFloat(getComputedStyle(el).paddingBottom)
    )
    expect(paddingBottom).toBeGreaterThanOrEqual(64)
    return
  }

  const planBox = await pricing.boundingBox()
  const barBox = await bar.boundingBox()
  expect(planBox).toBeTruthy()
  expect(barBox).toBeTruthy()
  expect(barBox!.height).toBeLessThanOrEqual(72)
  expect(planBox!.y + planBox!.height).toBeLessThanOrEqual(barBox!.y + 1)
}

async function assertNoForbiddenCopy(page: Page) {
  const text = await visibleText(page)
  for (const phrase of FORBIDDEN) {
    expect(text.toLowerCase()).not.toContain(phrase.toLowerCase())
  }
}

async function runViewportChecks(page: Page, pathName: string, width: number, height: number) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width, height })
  await page.goto(pathName, { waitUntil: 'networkidle' })
  await assertNoOverflow(page)
  await assertNoBrokenImages(page)
  await assertTapTargets(page)
  await assertNoForbiddenCopy(page)
  if (width <= 430) {
    await assertBottomBarDoesNotCoverPlanCtas(page)
  }
}

test.describe('Equinox Slice 1 QA', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
  })

  for (const width of [390, 1440] as const) {
    const height = width === 390 ? 844 : 900

    test(`home passes chrome/data QA at ${width}px`, async ({ page }) => {
      await runViewportChecks(page, '/', width, height)
    })

    test(`mcallen passes chrome/data QA at ${width}px`, async ({ page }) => {
      await runViewportChecks(page, '/mcallen', width, height)
    })
  }

  test('captures fresh Playwright screenshots for review', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })

    const shots: Array<{ pathName: string; file: string; size: { width: number; height: number } }> = [
      { pathName: '/', file: 'home-390.png', size: { width: 390, height: 844 } },
      { pathName: '/', file: 'home-1440.png', size: { width: 1440, height: 900 } },
      { pathName: '/mcallen', file: 'mcallen-390.png', size: { width: 390, height: 844 } },
      { pathName: '/mcallen', file: 'mcallen-1440.png', size: { width: 1440, height: 900 } },
    ]

    for (const shot of shots) {
      await page.setViewportSize(shot.size)
      await page.goto(shot.pathName, { waitUntil: 'networkidle' })

      const heroJoin = page.getByTestId('hero-join')
      if ((await heroJoin.count()) > 0) {
        await expect(heroJoin).toBeVisible()
        await expect
          .poll(async () =>
            heroJoin.evaluate((el) => {
              const style = getComputedStyle(el)
              const parent = el.parentElement
                ? getComputedStyle(el.parentElement)
                : style
              return {
                self: Number.parseFloat(style.opacity),
                parent: Number.parseFloat(parent.opacity),
                bg: style.backgroundColor,
              }
            })
          )
          .toMatchObject({
            self: 1,
            parent: 1,
          })
      }

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, shot.file),
        fullPage: false,
      })
      expect(fs.existsSync(path.join(SCREENSHOT_DIR, shot.file))).toBe(true)
    }
  })
})
