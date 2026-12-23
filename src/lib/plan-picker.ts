import type { MembershipType } from '@/lib/membership-options'

export const STAY_OPTIONS = [
  { value: 'week', label: 'A week' },
  { value: 'month', label: 'A month' },
  { value: 'longer', label: 'Longer' },
] as const

export const PAY_OPTIONS = [
  { value: 'commit', label: 'Monthly, at the lowest price' },
  { value: 'flexible', label: 'Monthly, with no commitment' },
  { value: 'upfront', label: 'Once for the whole year' },
] as const

export type Stay = (typeof STAY_OPTIONS)[number]['value']
export type Pay = (typeof PAY_OPTIONS)[number]['value']

/** Null until there are enough answers to recommend a plan. */
export function pickPlan(stay: Stay | null, pay: Pay | null): MembershipType | null {
  if (stay === 'week') return 'week_pass'
  if (stay === 'month') return 'one_month'
  if (stay !== 'longer') return null
  if (pay === 'commit') return '12_month_contract'
  if (pay === 'flexible') return 'month_to_month'
  if (pay === 'upfront') return '1_year_paid_in_full'
  return null
}

export const PLAN_REASONS: Record<MembershipType, string> = {
  week_pass: '7 days of full access, paid once.',
  one_month: '30 days of full access, paid once. No contract.',
  '12_month_contract': 'The lowest monthly price, with a 12-month commitment.',
  month_to_month: 'Pay monthly with no long-term commitment.',
  '1_year_paid_in_full': '12 months paid once, with no annual maintenance fee.',
}
