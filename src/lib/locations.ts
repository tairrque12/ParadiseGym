import { CONTACT, HOURS, phoneHref } from '@/lib/contact'
import {
  MEMBERSHIP_OPTIONS,
  type MembershipOption,
} from '@/lib/membership-options'

export const LOCATION_IDS = ['harlingen', 'mcallen'] as const

export type LocationId = (typeof LOCATION_IDS)[number]

export type LocationStatus = 'open' | 'presale'

export type LocationHours = {
  days: string
  time: string
}

export type GymLocation = {
  id: LocationId
  name: string
  status: LocationStatus
  href: string
  address: string
  phone: string
  phoneHref: string
  sqft: number
  hours: readonly LocationHours[] | null
  joinLink: string
  ctaLabel: string
  membershipOptions: readonly MembershipOption[]
  presaleNote?: string
  grandOpeningNote?: string
}

export const MCALLEN_PHONE = '956-328-5077'

export const HARLINGEN_JOIN_URL =
  'https://onlinejoin.abcfitness.com/signup/plan?club=32265'

export const MCALLEN_JOIN_URL =
  'https://onlinejoin.abcfitness.com/signup/plan?club=32367'

export const JOIN_NOW_LABEL = 'Get Membership →'

export const TOUR_FALLBACK_LABEL = 'Not ready? Book a free tour'

export const CHECKOUT_NOTE = 'Opens secure membership checkout in a new tab.'

/** @deprecated Use CHECKOUT_NOTE — kept as alias for gradual migration. */
export const ABC_CHECKOUT_NOTE = CHECKOUT_NOTE

/** Registration links keep these query params through checkout. */
export function joinUrl(locationId: LocationId, campaign: string): string {
  const base = locationId === 'mcallen' ? MCALLEN_JOIN_URL : HARLINGEN_JOIN_URL
  const url = new URL(base)
  url.searchParams.set('utm_source', 'website')
  url.searchParams.set('utm_medium', 'cta')
  url.searchParams.set('utm_campaign', `${locationId}-${campaign}`)
  return url.toString()
}

export function joinCtaLabel(locationId: LocationId): string {
  return locationId === 'mcallen' ? 'Join McAllen' : 'Join Harlingen'
}

export const HARLINGEN_PATH = '/harlingen'
export const MCALLEN_PATH = '/mcallen'

export const LOCATIONS: Record<LocationId, GymLocation> = {
  harlingen: {
    id: 'harlingen',
    name: 'Harlingen',
    status: 'open',
    href: HARLINGEN_PATH,
    address: CONTACT.address,
    phone: CONTACT.phone,
    phoneHref: CONTACT.phoneHref,
    sqft: 7500,
    hours: HOURS,
    joinLink: HARLINGEN_JOIN_URL,
    ctaLabel: JOIN_NOW_LABEL,
    membershipOptions: MEMBERSHIP_OPTIONS,
  },
  mcallen: {
    id: 'mcallen',
    name: 'McAllen',
    status: 'open',
    href: MCALLEN_PATH,
    address: '1001 N. Jackson Road, McAllen, TX 78501',
    phone: MCALLEN_PHONE,
    phoneHref: phoneHref(MCALLEN_PHONE),
    sqft: 20000,
    hours: HOURS,
    joinLink: MCALLEN_JOIN_URL,
    ctaLabel: JOIN_NOW_LABEL,
    // Same single-club plan set as Harlingen (no Day Pass / All-Club).
    membershipOptions: MEMBERSHIP_OPTIONS,
  },
}

export const LOCATION_LIST: readonly GymLocation[] = LOCATION_IDS.map(
  (id) => LOCATIONS[id]
)
