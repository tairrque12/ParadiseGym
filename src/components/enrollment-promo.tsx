'use client'

import { usePromoDaysLeft } from '@/context/promo-context'
import { ANNUAL_FEE, ENROLLMENT_FEE } from '@/lib/membership-options'
import { PROMO_END_LABEL, promoCountdownLabel } from '@/lib/promo'
import { cn } from '@/lib/utils'

/** Landing page: the LED line switches on and strikes out the fee. */
export function EnrollmentPromo() {
  const daysLeft = usePromoDaysLeft()
  if (daysLeft === null) return null

  return (
    <section
      aria-label="No enrollment fee offer"
      data-promo=""
      data-testid="enrollment-promo"
      className="overflow-hidden bg-night px-5 pb-4 pt-5 text-white md:px-8 md:pb-6 md:pt-8 lg:px-10 lg:pb-8 lg:pt-11"
    >
      <p className="sign flex flex-wrap items-center gap-x-[0.24em] text-[12.7vw] md:flex-nowrap md:whitespace-nowrap md:text-[8.1vw]">
        <span>No enrollment</span>
        <span>fee</span>
        <s className="relative text-white/45 no-underline">
          {ENROLLMENT_FEE}
          <span
            aria-hidden
            className="led led-strike absolute -left-[8%] top-[46%] !h-[0.09em] !w-[116%] rounded-full"
          />
        </s>
      </p>
      <p className="mt-3 text-base font-semibold sm:text-lg lg:mt-5 lg:text-xl">
        Join either gym by {PROMO_END_LABEL}.{' '}
        <span className="whitespace-nowrap text-led">{promoCountdownLabel(daysLeft)}</span>
      </p>
    </section>
  )
}

/** One line beside a price. */
export function EnrollmentNote({ className }: { className?: string }) {
  if (usePromoDaysLeft() === null) return null
  return (
    <p data-testid="enrollment-note" data-promo="" className={cn('font-bold', className)}>
      $0 enrollment through {PROMO_END_LABEL}
    </p>
  )
}

/** Sits beside each monthly price, so the fee is seen before checkout. */
export function AnnualFeeNote({ className }: { className?: string }) {
  return (
    <p className={className}>
      Plus {ANNUAL_FEE.amount} annual fee + tax, {ANNUAL_FEE.timing}
    </p>
  )
}

/** Enrollment fee under each recurring plan. */
export function EnrollmentTerms() {
  const active = usePromoDaysLeft() !== null

  return (
    <p className="mt-4 text-[15px]">
      {active ? <s>{ENROLLMENT_FEE} enrollment fee</s> : `${ENROLLMENT_FEE} enrollment fee`}
      {active ? (
        <strong data-promo=""> $0 enrollment through {PROMO_END_LABEL}</strong>
      ) : null}
    </p>
  )
}
