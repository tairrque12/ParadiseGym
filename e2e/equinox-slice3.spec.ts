import { test, expect, type Page } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const SCREENSHOT_DIR =
  '/cursor/stores/bot/paradise-gym-equinox/slice3-v2-screenshots'

const HOVER_QA_DIR = '/opt/cursor/artifacts/slice3-hover-qa'

const FORBIDDEN = [
  'All-Club',
  'Both Gyms',
  '$17.99',
  'Day Pass',
  'ABC Fitness',
  'abcfitness',
] as const

async function waitForSettled(page: Page) {
  await page.waitForLoadState('networkidle')
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve(null)))
    )
  })
  await page.waitForTimeout(500)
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

async function assertLuxuryHeroPhotos(page: Page) {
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

  const heroes = page.locator('img.photo-luxury')
  await expect(heroes.first()).toBeVisible()
  const count = await heroes.count()
  expect(count).toBeGreaterThanOrEqual(1)

  for (let i = 0; i < count; i++) {
    const naturalWidth = await heroes.nth(i).evaluate((img: HTMLImageElement) => img.naturalWidth)
    expect(naturalWidth, `hero photo ${i} broken`).toBeGreaterThan(0)
  }
}

async function assertAmenityPhotosFullyVisible(page: Page) {
  const amenityImgs = page.locator('#amenities img')
  const count = await amenityImgs.count()
  expect(count).toBeGreaterThanOrEqual(2)

  for (let i = 0; i < count; i++) {
    const stats = await amenityImgs.nth(i).evaluate((img: HTMLImageElement) => {
      const style = getComputedStyle(img)
      const parent = img.parentElement
      const parentStyle = parent ? getComputedStyle(parent) : null
      return {
        naturalWidth: img.naturalWidth,
        opacity: style.opacity,
        clipPath: style.clipPath,
        parentClipPath: parentStyle?.clipPath ?? 'none',
        visibility: style.visibility,
      }
    })
    expect(stats.naturalWidth, `amenity ${i} broken`).toBeGreaterThan(0)
    expect(Number(stats.opacity)).toBeGreaterThan(0.99)
    expect(stats.visibility).toBe('visible')
    expect(stats.clipPath === 'none' || !stats.clipPath.includes('inset(100%')).toBe(true)
    expect(
      stats.parentClipPath === 'none' || !stats.parentClipPath.includes('inset(100%')
    ).toBe(true)
  }
}

async function assertTapTargets(page: Page) {
  const undersized = await page.evaluate(() => {
    const selectors = [
      'header a',
      'header button',
      'nav a',
      '[data-testid="mobile-action-bar"] a',
      '[data-hero-cta] a',
      '#pricing a',
      '#hours a',
      '#hours button',
      'footer a',
    ]
    const nodes = selectors.flatMap((sel) =>
      Array.from(document.querySelectorAll<HTMLElement>(sel))
    )
    return nodes
      .filter((el) => {
        const style = getComputedStyle(el)
        if (style.display === 'none' || style.visibility === 'hidden') return false
        if (el.closest('[hidden]')) return false
        const rect = el.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0) return false
        return rect.height < 44 || rect.width < 44
      })
      .map((el) => {
        const rect = el.getBoundingClientRect()
        return {
          text: (el.textContent || '').trim().slice(0, 40),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        }
      })
  })
  expect(undersized).toEqual([])
}

async function assertNoForbiddenCopy(page: Page) {
  const text = await visibleText(page)
  for (const phrase of FORBIDDEN) {
    expect(text.toLowerCase()).not.toContain(phrase.toLowerCase())
  }
}

async function assertBottomBarDoesNotCoverPlanCtas(page: Page) {
  const pricing = page.locator('#pricing')
  await pricing.scrollIntoViewIfNeeded()
  await page.waitForTimeout(200)

  const overlap = await page.evaluate(() => {
    const bar = document.querySelector<HTMLElement>('[data-testid="mobile-action-bar"]')
    if (!bar || bar.hasAttribute('hidden')) return false
    const barRect = bar.getBoundingClientRect()
    const ctas = Array.from(
      document.querySelectorAll<HTMLElement>('#pricing a')
    )
    return ctas.some((cta) => {
      const r = cta.getBoundingClientRect()
      return r.bottom > barRect.top && r.top < barRect.bottom
    })
  })
  expect(overlap).toBe(false)
}

async function assertNoLocationBleed(
  page: Page,
  pathName: '/harlingen' | '/mcallen'
) {
  const text = await visibleText(page)
  if (pathName === '/mcallen') {
    expect(text).not.toMatch(/6201\s+FM\s+106/i)
    expect(text).not.toMatch(/956-990-5277/)
    expect(text).not.toMatch(/Paradise Gym Harlingen/i)
    expect(text).toMatch(/1001\s+N\.\s+Jackson/i)
  } else {
    expect(text).not.toMatch(/1001\s+N\.\s+Jackson/i)
    expect(text).not.toMatch(/956-328-5077/)
    expect(text).not.toMatch(/Paradise Gym McAllen/i)
    expect(text).toMatch(/6201\s+FM\s+106/i)
  }
}

async function assertRegistrationClubIds(page: Page, club: '32265' | '32367') {
  const hrefs = await page.locator('#pricing a').evaluateAll((nodes) =>
    nodes.map((node) => (node as HTMLAnchorElement).href)
  )
  expect(hrefs.length).toBeGreaterThanOrEqual(2)
  for (const href of hrefs) {
    expect(href).toContain(`club=${club}`)
  }
}

async function runClubChecks(
  page: Page,
  pathName: '/harlingen' | '/mcallen',
  width: number,
  height: number,
  reducedMotion: boolean
) {
  if (reducedMotion) {
    await page.emulateMedia({ reducedMotion: 'reduce' })
  } else {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
  }
  await page.setViewportSize({ width, height })
  await page.goto(pathName, { waitUntil: 'networkidle' })
  await waitForSettled(page)

  await assertNoOverflow(page)
  await assertLuxuryHeroPhotos(page)
  await assertAmenityPhotosFullyVisible(page)
  await assertTapTargets(page)
  await assertNoForbiddenCopy(page)
  await assertNoLocationBleed(page, pathName)
  await assertRegistrationClubIds(
    page,
    pathName === '/harlingen' ? '32265' : '32367'
  )
  if (width <= 430) {
    await assertBottomBarDoesNotCoverPlanCtas(page)
  }
}

test.describe('Equinox Slice 3 — club pages', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
    fs.mkdirSync(HOVER_QA_DIR, { recursive: true })
  })

  for (const width of [390, 1440] as const) {
    const height = width === 390 ? 844 : 900

    for (const pathName of ['/harlingen', '/mcallen'] as const) {
      test(`${pathName} passes QA at ${width}px`, async ({ page }) => {
        await runClubChecks(page, pathName, width, height, false)
      })

      test(`${pathName} amenity photos stay visible under reduced motion at ${width}px`, async ({
        page,
      }) => {
        await runClubChecks(page, pathName, width, height, true)
      })
    }
  }

  test('chooser top padding polish at 390 and 1440', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })

    for (const size of [
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(size)
      await page.goto('/', { waitUntil: 'networkidle' })
      await waitForSettled(page)

      const gap = await page.evaluate(() => {
        const heading = document.getElementById('choose-location-heading')
        const header = document.querySelector('header')
        if (!heading || !header) return null
        const headingTop = heading.getBoundingClientRect().top
        const headerBottom = header.getBoundingClientRect().bottom
        return headingTop - headerBottom
      })
      expect(gap).not.toBeNull()
      expect(gap!).toBeGreaterThanOrEqual(20)

      await page.screenshot({
        path: path.join(
          SCREENSHOT_DIR,
          size.width === 390 ? 'chooser-fold-390.png' : 'chooser-fold-1440.png'
        ),
        fullPage: false,
      })
    }
  })

  test('captures fresh Option A Playwright screenshots', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })

    const shots: Array<{
      pathName: string
      file: string
      size: { width: number; height: number }
    }> = [
      { pathName: '/harlingen', file: 'harlingen-390.png', size: { width: 390, height: 844 } },
      {
        pathName: '/harlingen',
        file: 'harlingen-1440.png',
        size: { width: 1440, height: 900 },
      },
      { pathName: '/mcallen', file: 'mcallen-390.png', size: { width: 390, height: 844 } },
      { pathName: '/mcallen', file: 'mcallen-1440.png', size: { width: 1440, height: 900 } },
    ]

    for (const shot of shots) {
      await page.setViewportSize(shot.size)
      await page.goto(shot.pathName, { waitUntil: 'networkidle' })
      await waitForSettled(page)

      // Ensure membership CTA is at full ivory opacity before capture
      const heroCta = page.getByTestId('hero-join')
      await expect(heroCta).toBeVisible()
      const opacity = await heroCta.evaluate((el) => getComputedStyle(el).opacity)
      expect(Number(opacity)).toBe(1)

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, shot.file),
        fullPage: true,
      })
      expect(fs.existsSync(path.join(SCREENSHOT_DIR, shot.file))).toBe(true)
    }

    // Scrolled 390 captures at Amenities/Memberships seam — solid #0B0B0C sticky
    // navbar + champagne hairline must be unmistakable over dark charcoal sections.
    for (const pathName of ['/harlingen', '/mcallen'] as const) {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(pathName, { waitUntil: 'networkidle' })
      await waitForSettled(page)

      await page.locator('#pricing').scrollIntoViewIfNeeded()
      await page.evaluate(() => {
        const pricing = document.getElementById('pricing')
        if (!pricing) return
        const top = pricing.getBoundingClientRect().top + window.scrollY
        // Pin the seam so amenities charcoal sits under the sticky header
        window.scrollTo(0, Math.max(0, top - 120))
      })
      await waitForSettled(page)

      const navStyles = await page.locator('header').evaluate((el) => {
        const styles = getComputedStyle(el)
        return {
          backgroundColor: styles.backgroundColor,
          borderBottomColor: styles.borderBottomColor,
          backdropFilter: styles.backdropFilter,
          webkitBackdropFilter: (styles as CSSStyleDeclaration & {
            webkitBackdropFilter?: string
          }).webkitBackdropFilter,
        }
      })
      expect(navStyles.backgroundColor).toMatch(/rgba?\(11,\s*11,\s*12(?:,\s*1)?\)/)
      expect(navStyles.backdropFilter === 'none' || !navStyles.backdropFilter).toBe(
        true
      )

      const file =
        pathName === '/harlingen'
          ? 'harlingen-scrolled-390.png'
          : 'mcallen-scrolled-390.png'
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, file),
        fullPage: false,
      })
      expect(fs.existsSync(path.join(SCREENSHOT_DIR, file))).toBe(true)
    }
  })

  test('captures Location Chooser hover polish evidence screenshots', async ({
    page,
  }) => {
    // Prefer motion so photo zoom / arrow slide are visible in captures
    await page.emulateMedia({ reducedMotion: 'no-preference' })

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/', { waitUntil: 'networkidle' })
    await waitForSettled(page)

    await page.screenshot({
      path: path.join(HOVER_QA_DIR, 'chooser-default-1440.png'),
      fullPage: false,
    })

    const harlingen = page.getByTestId('chooser-door-harlingen')
    const mcallen = page.getByTestId('chooser-door-mcallen')
    await expect(harlingen.locator('a')).toHaveCount(1)
    await expect(mcallen.locator('a')).toHaveCount(1)

    await harlingen.hover()
    await page.waitForTimeout(550)
    const harlingenHover = await harlingen.evaluate((el) => {
      const frame = el.querySelector('[data-testid="chooser-door-champagne-frame"]')
      const img = el.querySelector('img')
      const siblingDimmer = el.parentElement
        ?.querySelector('[data-testid="chooser-door-mcallen"]')
        ?.querySelector('[data-testid="chooser-door-dimmer"]')
      return {
        frameBorder: frame ? getComputedStyle(frame).borderTopColor : null,
        imgTransform: img ? getComputedStyle(img).transform : null,
        siblingDimmerBg: siblingDimmer
          ? getComputedStyle(siblingDimmer).backgroundColor
          : null,
      }
    })
    expect(harlingenHover.frameBorder).toMatch(/196,\s*164,\s*107/)
    expect(harlingenHover.imgTransform).toContain('matrix')
    expect(harlingenHover.imgTransform).not.toBe('none')
    expect(harlingenHover.siblingDimmerBg).toMatch(/rgba?\(11,\s*11,\s*12/)
    await page.screenshot({
      path: path.join(HOVER_QA_DIR, 'chooser-hover-harlingen-1440.png'),
      fullPage: false,
    })

    await mcallen.hover()
    await page.waitForTimeout(550)
    const mcallenHover = await mcallen.evaluate((el) => {
      const frame = el.querySelector('[data-testid="chooser-door-champagne-frame"]')
      const siblingDimmer = el.parentElement
        ?.querySelector('[data-testid="chooser-door-harlingen"]')
        ?.querySelector('[data-testid="chooser-door-dimmer"]')
      return {
        frameBorder: frame ? getComputedStyle(frame).borderTopColor : null,
        siblingDimmerBg: siblingDimmer
          ? getComputedStyle(siblingDimmer).backgroundColor
          : null,
      }
    })
    expect(mcallenHover.frameBorder).toMatch(/196,\s*164,\s*107/)
    expect(mcallenHover.siblingDimmerBg).toMatch(/rgba?\(11,\s*11,\s*12/)
    await page.screenshot({
      path: path.join(HOVER_QA_DIR, 'chooser-hover-mcallen-1440.png'),
      fullPage: false,
    })

    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/', { waitUntil: 'networkidle' })
    await waitForSettled(page)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    )
    expect(overflow).toBeLessThanOrEqual(1)
    await page.screenshot({
      path: path.join(HOVER_QA_DIR, 'chooser-390.png'),
      fullPage: true,
    })

    for (const file of [
      'chooser-default-1440.png',
      'chooser-hover-harlingen-1440.png',
      'chooser-hover-mcallen-1440.png',
      'chooser-390.png',
    ]) {
      expect(fs.existsSync(path.join(HOVER_QA_DIR, file))).toBe(true)
    }
  })
})
