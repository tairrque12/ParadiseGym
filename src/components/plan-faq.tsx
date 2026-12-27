import { TrackedPhoneLink } from '@/components/tracked-phone-link'
import { LOCATIONS, type LocationId } from '@/lib/locations'
import {
  ANNUAL_FEE,
  getMembershipOption,
  WALK_IN_DAY_PASS,
} from '@/lib/membership-options'

function DayPassAnswer({ locationId }: { locationId: LocationId }) {
  const location = LOCATIONS[locationId]
  const weekPass = getMembershipOption('week_pass')!
  const dayPass = WALK_IN_DAY_PASS[locationId]

  return (
    <>
      {dayPass
        ? `Walk-in day passes are ${dayPass.price} at the ${location.name} front desk. Online, the `
        : 'We don’t sell a day pass online. The '}
      shortest pass is the {weekPass.price} {weekPass.name} ({weekPass.priceNote}), good
      for 7 days. For walk-in visits, call{' '}
      <TrackedPhoneLink
        href={location.phoneHref}
        location={locationId}
        source="faq"
        className="-my-3 inline-block whitespace-nowrap py-3 font-semibold underline underline-offset-4"
      >
        {location.phone}
      </TrackedPhoneLink>
      .
    </>
  )
}

export function PlanFaq({ locationId }: { locationId: LocationId }) {
  const items = [
    {
      question: 'Is there a day pass?',
      answer: <DayPassAnswer locationId={locationId} />,
    },
    {
      question: 'Is there an annual fee?',
      answer: `Yes, on both monthly plans: ${ANNUAL_FEE.amount} + tax, ${ANNUAL_FEE.timing}. The 1 Year Paid in Full plan doesn’t have it.`,
    },
    {
      question: 'Do I have to sign a contract?',
      answer:
        'Only for the lowest monthly price, which is a 12-month commitment. Month to Month has no contract.',
    },
    {
      question: 'What’s included?',
      answer:
        locationId === 'mcallen'
          ? 'The full floor, infrared sauna and posing room.'
          : 'The full floor, showers, infrared sauna and posing room.',
    },
  ]

  return (
    <div data-testid="plan-faq" className="mt-12 lg:mt-16">
      <h3 className="mb-5 text-xl font-bold">Before you join</h3>
      <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.question}>
            <dt className="text-lg font-bold">{item.question}</dt>
            <dd className="mt-1 max-w-[58ch] text-base">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
