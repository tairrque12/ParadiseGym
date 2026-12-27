import { AnnualFeeNote, EnrollmentTerms } from '@/components/enrollment-promo'
import { PlanFaq } from '@/components/plan-faq'
import { PlanPicker } from '@/components/plan-picker'
import { TrackedPlanLink } from '@/components/tracked-plan-link'
import {
  CHECKOUT_NOTE,
  joinCtaLabel,
  joinUrl,
  LOCATIONS,
  type LocationId,
} from '@/lib/locations'
import type { MembershipOption } from '@/lib/membership-options'
import { SECTION_IDS } from '@/lib/sections'
import { cn } from '@/lib/utils'

function recurringTerms(locationId: LocationId, option: MembershipOption) {
  return [
    `Full access to ${LOCATIONS[locationId].name}, every open hour`,
    locationId === 'mcallen'
      ? 'Infrared sauna and posing room'
      : 'Showers, infrared sauna and posing room',
    option.slug === '12_month_contract'
      ? '12-month commitment'
      : 'Flexible monthly, no long-term commitment',
  ]
}

function singlePaymentCopy(locationId: LocationId, option: MembershipOption) {
  const club = LOCATIONS[locationId].name
  switch (option.slug) {
    case '1_year_paid_in_full':
      return `12 months of full ${club} access. No annual maintenance fee.`
    case 'one_month':
      return `30 days of full ${club} access. No contract.`
    case 'week_pass':
      return `7 days of full ${club} access.`
    default:
      return `Full ${club} access.`
  }
}

function priceParts(price: string) {
  const match = price.match(/^(\$[\d.]+)(.*)$/)
  if (!match) return { amount: price, suffix: '' }
  return { amount: match[1], suffix: match[2] }
}

type PlanProps = { locationId: LocationId; option: MembershipOption }

function RecurringPlan({ locationId, option }: PlanProps) {
  const recommended = option.slug === '12_month_contract'
  const { amount, suffix } = priceParts(option.price)

  return (
    <article
      className={cn(
        'flex flex-col rounded-[6px] p-6 lg:p-9',
        recommended
          ? 'bg-vinyl text-white min-[900px]:col-span-7'
          : 'bg-night text-white min-[900px]:col-span-5'
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="text-xl font-bold lg:text-2xl">{option.name}</h4>
        <span
          className={cn(
            'rounded-[6px] px-3 py-1.5 text-[15px] font-semibold',
            recommended ? 'bg-white text-night' : 'border border-white/40'
          )}
        >
          {recommended ? 'Recommended' : 'No Contract'}
        </span>
      </div>

      <p className="mt-8 leading-none lg:mt-12">
        <span
          className={cn(
            'block font-heading leading-[0.85]',
            recommended
              ? 'text-[clamp(5rem,23vw,7.5rem)] min-[900px]:text-[clamp(7rem,12.4vw,11.5rem)]'
              : 'text-[clamp(4.25rem,19vw,6rem)] min-[900px]:text-[clamp(5rem,7.8vw,7.25rem)]'
          )}
        >
          {amount}
        </span>
        <span className="mt-3 block text-lg font-semibold">
          {suffix} {option.priceNote}
        </span>
      </p>
      <AnnualFeeNote className="mt-1 text-base font-semibold" />

      <ul className="mb-6 mt-6 space-y-2 text-base lg:text-lg">
        {recurringTerms(locationId, option).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>

      <div className="mt-auto">
        <TrackedPlanLink
          href={joinUrl(locationId, option.slug)}
          location={locationId}
          plan={option.name}
          source="pricing_card"
          target="_blank"
          rel="noopener noreferrer"
          className={cn('btn w-full', recommended ? 'btn-white' : 'btn-line')}
        >
          {recommended ? 'Get membership' : 'Start membership'}
        </TrackedPlanLink>
        <EnrollmentTerms />
      </div>
    </article>
  )
}

function SinglePaymentPlan({ locationId, option }: PlanProps) {
  const { amount } = priceParts(option.price)

  return (
    <article className="grid items-center gap-x-8 gap-y-3 border-t-2 border-night py-6 min-[900px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,1.4fr)_auto]">
      <h4 className="text-xl font-bold lg:text-2xl">{option.name}</h4>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-heading text-[2.75rem] leading-none lg:text-[3.25rem]">
          {amount}
        </span>
        <span className="font-semibold">{option.priceNote}</span>
      </p>
      <p className="text-base">{singlePaymentCopy(locationId, option)}</p>
      <TrackedPlanLink
        href={joinUrl(locationId, option.slug)}
        location={locationId}
        plan={option.name}
        source="pricing_card"
        target="_blank"
        rel="noopener noreferrer"
        className="btn border-2 border-night hover:bg-night hover:text-white"
      >
        {joinCtaLabel(locationId)}
      </TrackedPlanLink>
    </article>
  )
}

export function Pricing({ locationId = 'harlingen' }: { locationId?: LocationId }) {
  const location = LOCATIONS[locationId]
  // Listed with the recommended 12-month plan first
  const recurring = location.membershipOptions.filter(
    (option) => option.category === 'recurring'
  )
  const singlePayment = location.membershipOptions.filter(
    (option) => option.category === 'single_payment'
  )

  return (
    <section
      id={SECTION_IDS.pricing}
      className="bg-chalk py-16 text-night lg:py-28"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-8 lg:px-10">
        <h2
          id="pricing-heading"
          className="sign text-[clamp(2.75rem,8.6vw,8rem)]"
        >
          Membership options
        </h2>
        <p className="mt-5 text-lg">
          Pick a plan for {location.name} and start training today. {CHECKOUT_NOTE}
        </p>

        <PlanPicker locationId={locationId} />

        <h3 className="mb-4 mt-10 text-xl font-bold lg:mt-14">Recurring</h3>
        <div className="grid gap-3 min-[900px]:grid-cols-12">
          {recurring.map((option) => (
            <RecurringPlan key={option.slug} locationId={locationId} option={option} />
          ))}
        </div>

        <h3 className="mb-4 mt-12 text-xl font-bold lg:mt-16">Single Payment</h3>
        <div className="border-b-2 border-night">
          {singlePayment.map((option) => (
            <SinglePaymentPlan key={option.slug} locationId={locationId} option={option} />
          ))}
        </div>

        <PlanFaq locationId={locationId} />
      </div>
    </section>
  )
}
