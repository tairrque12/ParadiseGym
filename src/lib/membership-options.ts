export const MEMBERSHIP_TYPES = [
  '12_month_contract',
  'month_to_month',
  '1_year_paid_in_full',
  'one_month',
  'week_pass',
] as const

export type MembershipType = (typeof MEMBERSHIP_TYPES)[number]

export type MembershipCategory = 'recurring' | 'single_payment'

export type MembershipOption = {
  slug: MembershipType
  name: string
  /** What the online checkout calls this plan, at both clubs. */
  checkoutName: string
  price: string
  priceNote?: string
  subLabel?: string
  category: MembershipCategory
}

export const MEMBERSHIP_OPTIONS: MembershipOption[] = [
  {
    slug: '12_month_contract',
    name: '12 Month Contract',
    checkoutName: '12 Month Term - Home Club',
    price: '$39.99/mo',
    priceNote: '+ tax',
    category: 'recurring',
  },
  {
    slug: 'month_to_month',
    name: 'Month to Month',
    checkoutName: 'Month to Month - Home Club',
    price: '$49.99/mo',
    priceNote: '+ tax',
    subLabel: 'No contract',
    category: 'recurring',
  },
  {
    slug: '1_year_paid_in_full',
    name: '1 Year Paid in Full',
    checkoutName: '1 Year Pass - Home Club',
    price: '$499.99',
    priceNote: '+ tax',
    category: 'single_payment',
  },
  {
    slug: 'one_month',
    name: 'One Month',
    checkoutName: '1 Month Pass - Home Club',
    price: '$89.99',
    priceNote: '+ tax',
    category: 'single_payment',
  },
  {
    slug: 'week_pass',
    name: 'Week Pass',
    checkoutName: '1 Week Pass - Home Club',
    price: '$49.99',
    priceNote: '+ tax',
    category: 'single_payment',
  },
]

/** The lowest monthly price, shown wherever a club is introduced. */
export const FROM_PRICE = `From ${MEMBERSHIP_OPTIONS[0].price}`

export const ENROLLMENT_FEE = '$30'

/** Charged on both recurring plans. */
export const ANNUAL_FEE = {
  amount: '$39.99',
  timing: 'billed 90 days after you join',
} as const

/**
 * Walk-in day passes, off until the club confirms a price. To publish one, set
 * for example `mcallen: { price: '$00.00' }` and it shows in the pricing FAQ.
 */
export const WALK_IN_DAY_PASS: Record<
  'harlingen' | 'mcallen',
  { price: string } | null
> = {
  harlingen: null,
  mcallen: null,
}

const MEMBERSHIP_OPTION_BY_SLUG = Object.fromEntries(
  MEMBERSHIP_OPTIONS.map((option) => [option.slug, option])
) as Record<MembershipType, MembershipOption>

export function getMembershipOption(
  slug: string
): MembershipOption | undefined {
  return MEMBERSHIP_OPTION_BY_SLUG[slug as MembershipType]
}

export function getMembershipTypeLabel(slug: string): string {
  return getMembershipOption(slug)?.name ?? slug.replaceAll('_', ' ')
}

export function getMembershipSelectLabel(slug: MembershipType): string {
  const option = MEMBERSHIP_OPTION_BY_SLUG[slug]
  if (!option) return slug

  const priceSuffix = option.priceNote
    ? ` — ${option.price} ${option.priceNote}`
    : ` — ${option.price}`

  return `${option.name}${priceSuffix}`
}

export const PRICING_DISCOUNT_NOTE =
  'Teachers, veterans, and first responders receive discounts on recurring memberships.'

export const PRICING_FOOTER_NOTE =
  'Please see front desk for current enrollment details.'
