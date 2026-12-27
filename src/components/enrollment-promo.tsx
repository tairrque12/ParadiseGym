'use client'

import { usePromoDaysLeft } from '@/context/promo-context'
import { ANNUAL_FEE, ENROLLMENT_FEE } from '@/lib/membership-options'
import { PROMO_END_LABEL } from '@/lib/promo'
import { cn } from '@/lib/utils'

/** Landing page: the offer, said once. */
export function EnrollmentPromo() {
  if (usePromoDaysLeft() === null) return null

  return (
    <p
      data-promo=""
      data-testid="enrollment-promo"
      className="text-base font-bold text-led max-[359px]:text-sm sm:text-lg lg:text-xl"
    >
      No enrollment fee through {PROMO_END_LABEL}
    </p>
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
