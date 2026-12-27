import { joinUrl, type LocationId } from '@/lib/locations'
import type { MembershipType } from '@/lib/membership-options'

/**
 * Each club's plan ids, read from its live checkout on December 27, 2026. They
 * open checkout with that plan selected. Set one to null if the plan is
 * replaced there: the link then opens the club's plan list. Checkout itself
 * also shows the full list for an id it doesn't know.
 */
export const CHECKOUT_PLAN_IDS: Record<
  LocationId,
  Record<MembershipType, string | null>
> = {
  harlingen: {
    '12_month_contract': '23f79730441b4fc68c6494dea8ad616b',
    month_to_month: '52aedf6d9791488298d241550ea6b68d',
    '1_year_paid_in_full': '5aa2c09aad0848598cd67847a2927c5b',
    one_month: 'a89684d2b81a452bace7b502b85ed6fd',
    week_pass: 'fc9ccc536bc146f5abf15b5de68227ca',
  },
  mcallen: {
    '12_month_contract': 'a039b14127b64549bbce98da3f070a5f',
    month_to_month: '92804f6825864146a8da29ffe5bf1fa9',
    '1_year_paid_in_full': '71c3daf1aff54f93aa7e5d264af4e57e',
    one_month: '7e10233d618441bdb09f60c32884a0fb',
    week_pass: 'f6d476a447f64fb4a7a817c6e753654c',
  },
}

/** The club's checkout with one plan selected, or its plan list without an id. */
export function planJoinUrl(
  location: LocationId,
  plan: MembershipType,
  campaign: string
): string {
  const url = new URL(joinUrl(location, campaign))
  const planId = CHECKOUT_PLAN_IDS[location][plan]
  if (planId) url.searchParams.set('planId', planId)
  return url.toString()
}
