import { gymClock } from '@/lib/open-status'

/** Enrollment fees are waived at both gyms through this day, Central time. */
export const PROMO_LAST_DAY = '2026-12-31'
/** Midnight Central at the end of PROMO_LAST_DAY. */
export const PROMO_ENDS_AT = '2027-01-01T00:00:00-06:00'
export const PROMO_END_LABEL = 'December 31'

/** Whole days left, 0 on the last day, null once the offer is over. */
export function promoDaysLeft(now = new Date()): number | null {
  const today = Date.parse(gymClock(now).date)
  const days = Math.round((Date.parse(PROMO_LAST_DAY) - today) / 86_400_000)
  return days < 0 ? null : days
}

export function promoCountdownLabel(daysLeft: number): string {
  if (daysLeft === 0) return 'Last day'
  return daysLeft === 1 ? '1 day left' : `${daysLeft} days left`
}
