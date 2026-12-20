'use client'

import Link from 'next/link'
import { MapAddressLink } from '@/components/map-address-link'
import { NeonButton } from '@/components/NeonButton'
import { HeroFrame } from '@/components/hero-frame'
import { MaskedLine, NeonRule, Rise } from '@/components/motion'
import { CHECKOUT_NOTE, joinUrl, LOCATIONS } from '@/lib/locations'
import { MCALLEN_NOW_OPEN_LABEL } from '@/lib/mcallen-opening'
import { SECTION_IDS } from '@/lib/sections'

export function McAllenHero() {
  const mcallen = LOCATIONS.mcallen

  return (
    <HeroFrame showPhoto={false}>
      <div className="max-w-xl">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Link
            href="/#locations"
            className="inline-flex min-h-11 items-center text-sm text-alabaster/80 underline underline-offset-4 hover:text-champagne"
          >
            Change location
          </Link>
          <p
            data-testid="mcallen-opening"
            className="inline-flex min-h-11 items-center gap-2 text-[13px] font-medium uppercase tracking-[0.22em] text-champagne"
          >
            <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-champagne" />
            {MCALLEN_NOW_OPEN_LABEL}
          </p>
        </div>
        <NeonRule className="mt-3" trigger="mount" />

        <h1 className="mt-4 font-heading text-[clamp(2.75rem,11vw,3.5rem)] font-light leading-[1.04] tracking-[-0.02em] text-alabaster md:text-[clamp(3.5rem,5vw,4.5rem)]">
          <MaskedLine>Paradise Gym</MaskedLine>
          <MaskedLine delay={0.12}>
            <em className="not-italic italic">McAllen</em>
          </MaskedLine>
        </h1>

        <Rise delay={0.28}>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-alabaster/80 sm:text-lg">
            {mcallen.sqft.toLocaleString('en-US')} sq ft of custom-built training
            in {mcallen.name}.
          </p>
          <MapAddressLink address={mcallen.address} />
        </Rise>

        <Rise delay={0.42} fade={false}>
          <div data-hero-cta="" className="mt-6 flex flex-col items-stretch gap-3 sm:items-start">
            <NeonButton
              href={joinUrl('mcallen', 'hero')}
              target="_blank"
              rel="noopener noreferrer"
              testId="hero-join"
              membership={{ location: 'mcallen', placement: 'hero' }}
              className="w-full opacity-100 sm:w-auto"
            >
              Get Membership →
            </NeonButton>
            <a
              href={`#${SECTION_IDS.pricing}`}
              className="inline-flex min-h-11 items-center text-sm text-alabaster/75 underline decoration-white/25 underline-offset-4 transition-colors duration-200 hover:text-alabaster hover:decoration-alabaster"
            >
              View membership options
            </a>
            <p className="max-w-sm text-[13px] leading-relaxed text-alabaster/70">
              {CHECKOUT_NOTE}
            </p>
          </div>
        </Rise>
      </div>
    </HeroFrame>
  )
}
