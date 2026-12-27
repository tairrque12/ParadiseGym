'use client'

import { useEffect, useRef, useState } from 'react'
import { AnnualFeeNote, EnrollmentTerms } from '@/components/enrollment-promo'
import { Mark } from '@/components/Mark'
import { TrackedPlanLink } from '@/components/tracked-plan-link'
import { trackPlanPickerResult } from '@/lib/analytics'
import { CHECKOUT_PLAN_IDS, planJoinUrl } from '@/lib/checkout-plans'
import { safely } from '@/lib/dom'
import type { LocationId } from '@/lib/locations'
import { getMembershipOption } from '@/lib/membership-options'
import {
  PAY_OPTIONS,
  pickPlan,
  PLAN_REASONS,
  STAY_OPTIONS,
  type Pay,
  type Stay,
} from '@/lib/plan-picker'
import { PLAN_PICKER_ID } from '@/lib/sections'
import { cn } from '@/lib/utils'

function Question<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  className,
}: {
  name: string
  legend: string
  options: readonly { value: T; label: string }[]
  value: T | null
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-lg font-semibold">{legend}</legend>
      <div className={cn('grid gap-2', className)}>
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-[52px] cursor-pointer items-center justify-center rounded-[6px] border-2 border-night px-3 text-center font-semibold leading-tight transition-colors duration-200 hover:bg-night/10 has-[:checked]:bg-night has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-vinyl motion-reduce:transition-none"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function PlanPicker({ locationId }: { locationId: LocationId }) {
  const [stay, setStay] = useState<Stay | null>(null)
  const [pay, setPay] = useState<Pay | null>(null)

  const slug = pickPlan(stay, pay)
  const plan = slug ? getMembershipOption(slug) : undefined
  const flexible = getMembershipOption('month_to_month')!

  const resultRef = useRef<HTMLDivElement>(null)

  // On a phone the answer can land below the fold, taking the button with it.
  useEffect(() => {
    if (!slug) return
    safely(() => resultRef.current?.scrollIntoView?.({ block: 'nearest' }))
  }, [slug])

  function answer(nextStay: Stay, nextPay: Pay | null) {
    setStay(nextStay)
    setPay(nextPay)
    const result = pickPlan(nextStay, nextPay)
    if (result && result !== slug) {
      trackPlanPickerResult({
        plan: getMembershipOption(result)!.name,
        location: locationId,
        stay: nextStay,
        pay: nextStay === 'longer' && nextPay ? nextPay : 'none',
      })
    }
  }

  return (
    <div
      id={PLAN_PICKER_ID}
      data-testid="plan-picker"
      className="mt-8 grid scroll-mt-4 overflow-hidden rounded-[6px] border-2 border-night min-[900px]:grid-cols-12 lg:mt-12"
    >
      <div className="space-y-7 p-5 md:p-6 min-[900px]:col-span-7 lg:p-9">
        <h3 className="sign text-[clamp(2rem,4vw,3.5rem)]">Which plan fits you?</h3>
        <Question
          name="picker-stay"
          legend="How long do you want to train here?"
          options={STAY_OPTIONS}
          value={stay}
          onChange={(value) => answer(value, value === 'longer' ? pay : null)}
          className="grid-cols-3"
        />
        {stay === 'longer' ? (
          <Question
            name="picker-pay"
            legend="How do you want to pay?"
            options={PAY_OPTIONS}
            value={pay}
            onChange={(value) => answer('longer', value)}
            className="sm:grid-cols-3"
          />
        ) : null}
      </div>

      <div
        ref={resultRef}
        aria-live="polite"
        className={cn(
          'relative isolate flex flex-col justify-center overflow-hidden min-[900px]:col-span-5 min-[900px]:min-h-[340px]',
          plan ? 'bg-vinyl p-5 text-white md:p-6 lg:p-9' : 'bg-night text-white'
        )}
      >
        {plan && slug ? (
          <div key={slug} className="hang">
            <p className="text-xl font-bold lg:text-2xl">{plan.name}</p>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
              <span className="font-heading text-[clamp(4rem,7vw,6.5rem)] leading-[0.9]">
                {plan.price.replace('/mo', '')}
              </span>
              <span className="font-semibold">
                {plan.price.includes('/mo') ? '/mo ' : ''}
                {plan.priceNote}
              </span>
            </p>
            {plan.category === 'recurring' ? (
              <AnnualFeeNote className="mt-1 font-semibold" />
            ) : null}
            <p className="mb-5 mt-3 text-lg">{PLAN_REASONS[slug]}</p>
            <TrackedPlanLink
              href={planJoinUrl(locationId, slug, `picker-${slug}`)}
              location={locationId}
              plan={plan.name}
              source="picker"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-white w-full"
            >
              Join Online — {plan.name}
            </TrackedPlanLink>
            <p className="mt-3 text-[15px]">
              Checkout opens in a new tab.
              {/* Without a plan id it opens on the plan list, so say what to pick. */}
              {CHECKOUT_PLAN_IDS[locationId][slug]
                ? null
                : ` Choose “${plan.checkoutName}” there to finish.`}
            </p>
            {plan.category === 'recurring' ? <EnrollmentTerms /> : null}
            {slug === 'one_month' ? (
              <p className="mt-4 text-[15px]">
                Might stay longer? {flexible.name} is {flexible.price} {flexible.priceNote}, plus
                fees.
              </p>
            ) : null}
          </div>
        ) : (
          <div className="flex h-full items-end p-6 max-[899px]:hidden lg:p-9">
            <Mark className="absolute -top-16 left-[48%] -z-10 h-[420px] max-w-none text-vinyl" />
            <p className="max-w-[9ch] text-xl font-semibold lg:text-2xl">
              {stay === 'longer' ? 'One more answer to go.' : 'Your plan shows up here.'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
