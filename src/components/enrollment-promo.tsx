'use client'

import { usePromoDaysLeft } from '@/context/promo-context'
import { PROMO_END_LABEL, promoCountdownLabel } from '@/lib/promo'

/** Landing page: the LED line switches on and strikes out the fee. */
export function EnrollmentPromo() {
  const daysLeft = usePromoDaysLeft()
  if (daysLeft === null) return null

  return (
    <section
      aria-label="No enrollment fee offer"
      data-testid="enrollment-promo"
      className="overflow-hidden bg-night px-5 pb-6 pt-8 text-white md:px-8 lg:px-10 lg:pb-8 lg:pt-11"
    >
      <p className="sign flex flex-wrap items-center gap-x-[0.24em] text-[12.7vw] md:flex-nowrap md:whitespace-nowrap md:text-[8.1vw]">
        <span>No enrollment</span>
        <span>fee</span>
        <s className="relative text-white/45 no-underline">
          $30
          <span
            aria-hidden
            className="led led-strike absolute -left-[8%] top-[46%] !h-[0.09em] !w-[116%] rounded-full"
          />
        </s>
      </p>
      <p className="mt-4 text-lg font-semibold lg:mt-5 lg:text-xl">
        Join either gym by {PROMO_END_LABEL}.{' '}
        <span className="whitespace-nowrap text-led">{promoCountdownLabel(daysLeft)}</span>
      </p>
    </section>
  )
}

/** Club hero: one line above the join button. */
export function EnrollmentHeroNote() {
  if (usePromoDaysLeft() === null) return null
  return (
    <p data-testid="hero-promo" className="mt-3 text-lg font-bold lg:text-xl">
      No enrollment fee through {PROMO_END_LABEL}
    </p>
  )
}

/** Fee terms under each recurring plan. */
export function EnrollmentTerms() {
  const active = usePromoDaysLeft() !== null

  return (
    <p className="mt-4 text-[15px]">
      {active ? (
        <>
          <s>$30 enrollment fee</s>{' '}
          <strong>$0 enrollment through {PROMO_END_LABEL}</strong>, plus a
        </>
      ) : (
        '$30 enrollment fee, plus a'
      )}{' '}
      $39.99 annual fee billed 90 days after you join
    </p>
  )
}
