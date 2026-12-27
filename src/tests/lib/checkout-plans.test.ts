import { describe, expect, it } from 'vitest'
import { CHECKOUT_PLAN_IDS, planJoinUrl } from '@/lib/checkout-plans'
import { LOCATION_IDS } from '@/lib/locations'
import { MEMBERSHIP_TYPES } from '@/lib/membership-options'

describe('checkout plan links', () => {
  it('selects the plan at the right club and keeps the UTM params', () => {
    for (const [location, club] of [
      ['harlingen', '32265'],
      ['mcallen', '32367'],
    ] as const) {
      for (const plan of MEMBERSHIP_TYPES) {
        const url = new URL(planJoinUrl(location, plan, `picker-${plan}`))
        expect(url.origin + url.pathname).toBe('https://onlinejoin.abcfitness.com/signup/plan')
        expect(Object.fromEntries(url.searchParams)).toEqual({
          club,
          utm_source: 'website',
          utm_medium: 'cta',
          utm_campaign: `${location}-picker-${plan}`,
          planId: CHECKOUT_PLAN_IDS[location][plan],
        })
      }
    }
  })

  it('never shares an id between plans or clubs', () => {
    const ids = LOCATION_IDS.flatMap((id) => Object.values(CHECKOUT_PLAN_IDS[id]))
    expect(new Set(ids).size).toBe(10)
    for (const id of ids) expect(id).toMatch(/^[0-9a-f]{32}$/)
  })
})
