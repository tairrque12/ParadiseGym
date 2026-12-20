'use client'

import Link from 'next/link'
import { MapAddressLink } from '@/components/map-address-link'
import { Wordmark } from '@/components/Logo'
import { NeonButton } from '@/components/NeonButton'
import { HeroFrame } from '@/components/hero-frame'
import { NeonRule, Rise } from '@/components/motion'
import { OpenTodayHours } from '@/components/open-today-hours'
import { CHECKOUT_NOTE, joinUrl, LOCATIONS } from '@/lib/locations'
import { MEMBERSHIP_OPTIONS } from '@/lib/membership-options'

export function Hero() {
  const harlingen = LOCATIONS.harlingen
  const fromPrice = MEMBERSHIP_OPTIONS.find(
    (option) => option.slug === '12_month_contract'
  )?.price

  return (
    <HeroFrame id="harlingen">
      <div className="max-w-xl">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Link
            href="/#locations"
            className="inline-flex min-h-11 items-center text-sm text-alabaster/80 underline underline-offset-4 hover:text-champagne"
          >
            Change location
          </Link>
          <p className="inline-flex min-h-11 items-center text-[13px] font-medium uppercase tracking-[0.22em] text-champagne">
            Harlingen
          </p>
        </div>
        <NeonRule className="mt-3" trigger="mount" />
        <Wordmark as="h2" className="mt-4" />
        <Rise delay={0.28}>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-alabaster/80 sm:text-lg">
            Where Strength Meets Aesthetics
          </p>
          <ul className="mt-5 space-y-1 text-[15px] leading-relaxed text-alabaster/75">
            <li>
              <OpenTodayHours />
            </li>
            <li><MapAddressLink address={harlingen.address} /></li>
            {fromPrice ? <li>From {fromPrice}</li> : null}
          </ul>
        </Rise>
        <Rise delay={0.42} fade={false}>
          <div data-hero-cta="" className="mt-6 flex flex-col items-stretch gap-3 sm:items-start">
            <NeonButton
              href={joinUrl('harlingen', 'hero')}
              target="_blank"
              rel="noopener noreferrer"
              testId="hero-join"
              membership={{ location: 'harlingen', placement: 'hero' }}
              className="w-full opacity-100 sm:w-auto"
            >
              Get Membership →
            </NeonButton>
            <p className="max-w-sm text-[13px] leading-relaxed text-alabaster/70">
              {CHECKOUT_NOTE}
            </p>
          </div>
        </Rise>
      </div>
    </HeroFrame>
  )
}
