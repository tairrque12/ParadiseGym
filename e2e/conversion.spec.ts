import { expect, test } from '@playwright/test'
import { CHECKOUT_PLAN_IDS } from '../src/lib/checkout-plans'

type Tracked = { name: string; data: Record<string, string> }

declare global {
  interface Window {
    __events: Tracked[]
  }
}

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

test.describe('Phone conversion path', () => {
  test('picker sends each plan to that club checkout with source picker', async ({ page }) => {
    await page.addInitScript(() => {
      window.__events = []
      ;(window as unknown as { va: unknown }).va = (kind: string, event: Tracked) => {
        if (kind === 'event') window.__events.push(event)
      }
    })
    await page.context().route(/abcfitness/, (route) => route.fulfill({ body: 'checkout' }))
    await page.goto('/mcallen')
    await page.getByTestId('hero-find-plan').tap()

    const picker = page.getByTestId('plan-picker')
    // Let the jump finish; a scripted tap would cut the smooth scroll short
    await expect
      .poll(() => picker.evaluate((el) => Math.round(el.getBoundingClientRect().top)))
      .toBeLessThan(130)
    for (const [answers, plan, slug] of [
      [['A week'], 'Week Pass', 'week_pass'],
      [['A month'], 'One Month', 'one_month'],
      [['Longer', 'Monthly, at the lowest price'], '12 Month Contract', '12_month_contract'],
      [['Longer', 'Monthly, with no commitment'], 'Month to Month', 'month_to_month'],
      [['Longer', 'Once for the whole year'], '1 Year Paid in Full', '1_year_paid_in_full'],
    ] as const) {
      for (const answer of answers) await picker.getByText(answer, { exact: true }).tap()
      const join = picker.getByRole('link', { name: `Join Online — ${plan}` })
      await expect(join).toBeInViewport({ ratio: 1 })

      const opened = page.waitForEvent('popup')
      await join.tap()
      const tab = await opened
      await tab.waitForURL(/abcfitness/)
      const checkout = new URL(tab.url())
      expect(checkout.origin + checkout.pathname).toBe(
        'https://onlinejoin.abcfitness.com/signup/plan'
      )
      expect(checkout.searchParams.get('club')).toBe('32367')
      expect(checkout.searchParams.get('utm_campaign')).toBe(`mcallen-picker-${slug}`)
      expect(checkout.searchParams.get('planId')).toBe(CHECKOUT_PLAN_IDS.mcallen[slug])
      await tab.close()

      const events = await page.evaluate(() => window.__events.splice(0))
      for (const name of ['plan_picker_result', 'plan_click']) {
        expect(events.findLast((event) => event.name === name)?.data).toMatchObject({
          plan,
          location: 'mcallen',
          source: 'picker',
        })
      }
    }
  })

  test('header link works on the first tap while the opening plays', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByTestId('lights-on')).toBeVisible()
    await page.getByRole('banner').getByRole('link', { name: 'Gallery' }).tap()
    await expect(page).toHaveURL(/\/gallery$/)
  })

  test('menu opens on the first tap', async ({ page }) => {
    await page.goto('/gallery')
    await page.getByTestId('mobile-menu-button').tap()
    await expect(page.getByRole('dialog').getByText('Choose McAllen')).toBeVisible()
  })

  test('menu opens for a tap made before the scripts load', async ({ page }) => {
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route(/_next\/static\/chunks/, async (route) => {
      await held
      await route.continue()
    })
    await page.goto('/mcallen', { waitUntil: 'commit' })
    await page.getByTestId('mobile-menu-button').tap()
    release()
    await expect(page.getByRole('dialog')).toBeVisible()
  })

  test('next photo responds to every tap', async ({ page }) => {
    await page.goto('/gallery')
    await page.getByRole('button', { name: /view larger/i }).first().tap()
    const dialog = page.getByRole('dialog')
    const next = dialog.getByRole('button', { name: 'Next photo' })
    const size = (await next.boundingBox())!
    expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(44)

    for (const count of [2, 3, 4, 5, 1]) {
      await next.tap()
      await expect(dialog.getByText(`(${count} of 5)`)).toBeVisible({ timeout: 500 })
      await expect(dialog.getByRole('img')).toHaveCount(1)
    }
  })

  test('cached pages hide the offer on January 1', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-01T00:00:01-06:00'))
    // Scripts blocked: only the cached HTML and its inline script
    await page.route(/_next\/static\/chunks/, (route) => route.abort())
    for (const path of ['/', '/harlingen', '/mcallen']) {
      await page.goto(path)
      await expect(page.getByText(/December 31/).filter({ visible: true })).toHaveCount(0)
    }
  })
})
