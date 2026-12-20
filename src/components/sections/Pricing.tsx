import { TrackedPlanLink } from '@/components/tracked-plan-link'
import {
  joinCtaLabel,
  joinUrl,
  LOCATIONS,
  type LocationId,
} from '@/lib/locations'
import type { MembershipOption } from '@/lib/membership-options'
import { SECTION_IDS } from '@/lib/sections'
import { cn } from '@/lib/utils'

const ENROLLMENT_FEE_LINE =
  '$30 enrollment fee · $39.99 annual fee billed 90 days after join'

function recurringBullets(locationId: LocationId, option: MembershipOption) {
  const club = locationId === 'mcallen' ? 'McAllen' : 'Harlingen'
  const included =
    locationId === 'mcallen'
      ? 'Infrared sauna & posing room included'
      : 'Showers, infrared sauna & posing room included'

  if (option.slug === '12_month_contract') {
    return [
      `Full ${club} access (5am – Midnight)`,
      included,
      '12-month commitment',
    ]
  }

  return [
    `Full ${club} access (5am – Midnight)`,
    included,
    'Flexible monthly — no long-term commitment',
  ]
}

function singlePaymentCopy(locationId: LocationId, option: MembershipOption) {
  const club = locationId === 'mcallen' ? 'McAllen' : 'Harlingen'
  switch (option.slug) {
    case '1_year_paid_in_full':
      return `12 months of full ${club} access. No annual maintenance fee.`
    case 'one_month':
      return `30 days of full ${club} access paid upfront. No contract.`
    case 'week_pass':
      return `7 days of full ${club} access paid in full.`
    default:
      return `Full ${club} access.`
  }
}

function priceParts(price: string) {
  const match = price.match(/^(\$[\d.]+)(.*)$/)
  if (!match) return { amount: price, suffix: '' }
  return { amount: match[1], suffix: match[2] }
}

function RecurringCard({
  locationId,
  option,
}: {
  locationId: LocationId
  option: MembershipOption
}) {
  const recommended = option.slug === '12_month_contract'
  const { amount, suffix } = priceParts(option.price)
  const ctaLabel = recommended ? 'Get Membership →' : 'Start Membership →'

  return (
    <article
      className={cn(
        'flex flex-col justify-between gap-7 border p-8 text-alabaster lg:p-11',
        recommended
          ? 'border-champagne bg-[#0B0B0C] shadow-[0_0_0_1px_rgba(196,164,107,0.12),0_24px_60px_rgba(0,0,0,0.35)]'
          : 'border-[rgba(247,245,240,0.08)] bg-[#131316]'
      )}
    >
      <div>
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-champagne">
          {recommended ? 'Recommended' : 'No Contract'}
        </p>
        <h3 className="mb-2.5 font-heading text-[38px] font-normal leading-[1.08]">
          {option.name}
        </h3>
        <div className="mb-[22px] text-[38px] font-light tracking-[-0.02em] tabular-nums">
          {amount}
          <small className="text-sm font-normal text-champagne-stone">
            {suffix || ''} {option.priceNote}
          </small>
        </div>
        <ul
          className={cn(
            'grid gap-2.5 border-t pt-5 text-sm text-champagne-stone',
            recommended
              ? 'border-[rgba(196,164,107,0.28)]'
              : 'border-[rgba(247,245,240,0.08)]'
          )}
        >
          {recurringBullets(locationId, option).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] text-champagne-stone">{ENROLLMENT_FEE_LINE}</p>
      </div>
      <TrackedPlanLink
        href={joinUrl(locationId, option.slug)}
        location={locationId}
        plan={option.name}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'inline-flex min-h-12 items-center justify-center rounded-sm px-7 text-[12px] font-medium uppercase tracking-[0.16em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne',
          recommended
            ? 'bg-[#F7F5F0] text-jet opacity-100'
            : 'border border-[rgba(247,245,240,0.42)] bg-transparent text-alabaster'
        )}
      >
        {ctaLabel}
      </TrackedPlanLink>
    </article>
  )
}

function SingleCell({
  locationId,
  option,
}: {
  locationId: LocationId
  option: MembershipOption
}) {
  const { amount } = priceParts(option.price)

  return (
    <article className="flex flex-col justify-between gap-5 bg-[#131316] p-7 text-alabaster lg:p-9">
      <div>
        <h3 className="mb-1.5 font-heading text-[28px] font-normal text-alabaster">
          {option.name}
        </h3>
        <div className="mb-2 text-[26px] font-light tabular-nums text-alabaster">
          {amount}{' '}
          <small className="text-[13px] font-normal text-champagne-stone">
            {option.priceNote}
          </small>
        </div>
        <p className="text-sm text-champagne-stone">
          {singlePaymentCopy(locationId, option)}
        </p>
      </div>
      <TrackedPlanLink
        href={joinUrl(locationId, option.slug)}
        location={locationId}
        plan={option.name}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-12 items-center justify-center rounded-sm border border-[rgba(247,245,240,0.42)] bg-transparent px-7 text-[12px] font-medium uppercase tracking-[0.16em] text-alabaster focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
      >
        {joinCtaLabel(locationId)}
      </TrackedPlanLink>
    </article>
  )
}

export function Pricing({
  locationId = 'harlingen',
}: {
  locationId?: LocationId
}) {
  const location = LOCATIONS[locationId]
  const options = location.membershipOptions
  const recurring = options.filter((option) => option.category === 'recurring')
  const singlePayment = options.filter(
    (option) => option.category === 'single_payment'
  )

  // Recommended 12 Month first, then Month to Month
  const orderedRecurring = [...recurring].sort((a, b) => {
    if (a.slug === '12_month_contract') return -1
    if (b.slug === '12_month_contract') return 1
    return 0
  })

  return (
    <section
      id={SECTION_IDS.pricing}
      className="relative scroll-mt-24 border-b border-[rgba(247,245,240,0.08)] bg-[#1A1A1F] py-[72px] text-alabaster lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-[22px] lg:px-14">
        <div className="mb-11 flex max-w-[680px] flex-col gap-3.5 lg:mb-16">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-champagne">
            Membership · {location.name}
          </p>
          <h2
            id="pricing-heading"
            className="font-heading text-[40px] font-light leading-[1.06] tracking-[-0.015em] lg:text-[62px]"
          >
            Membership options
          </h2>
          <p className="max-w-[520px] text-[15px] text-champagne-stone">
            {locationId === 'mcallen'
              ? '20,000 sq ft — join Paradise Gym McAllen. Choose your term and begin training today.'
              : 'Transparent plans for Paradise Gym Harlingen. Choose your term and begin training today.'}
          </p>
        </div>

        <p className="mb-6 border-b border-[rgba(247,245,240,0.08)] pb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-champagne-stone">
          Recurring
        </p>
        <div className="mb-14 grid grid-cols-1 gap-6 min-[900px]:grid-cols-[1.06fr_0.94fr] min-[900px]:gap-7">
          {orderedRecurring.map((option) => (
            <RecurringCard
              key={option.slug}
              locationId={locationId}
              option={option}
            />
          ))}
        </div>

        <p className="mb-6 border-b border-[rgba(247,245,240,0.08)] pb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-champagne-stone">
          Single Payment
        </p>
        <div className="grid grid-cols-1 gap-px border border-[rgba(247,245,240,0.08)] bg-[rgba(247,245,240,0.08)] min-[900px]:grid-cols-3">
          {singlePayment.map((option) => (
            <SingleCell
              key={option.slug}
              locationId={locationId}
              option={option}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
