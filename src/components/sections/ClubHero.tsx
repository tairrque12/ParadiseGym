'use client'

import Image from 'next/image'
import Link from 'next/link'
import { NeonButton } from '@/components/NeonButton'
import { Rise } from '@/components/motion'
import { LOCATIONS, type LocationId } from '@/lib/locations'
import { MCALLEN_NOW_OPEN_LABEL } from '@/lib/mcallen-opening'
import { SECTION_IDS } from '@/lib/sections'
import { cn } from '@/lib/utils'

const HERO_COPY: Record<
  LocationId,
  {
    image: string
    imageAlt: string
    eyebrow: string
    meta: string
    specs: readonly { label: string; value: string }[]
  }
> = {
  harlingen: {
    image: '/images/gallery/gym-floor.png',
    imageAlt: 'Paradise Gym Harlingen training floor',
    eyebrow: 'Harlingen, Texas',
    meta: '6201 FM 106, Unit 16A, Harlingen, TX 78550 · Open 5am – Midnight',
    specs: [
      { label: 'The Floor', value: '7,500 Sq Ft' },
      { label: 'Hours', value: '5am – Midnight' },
      { label: 'Membership', value: 'From $39.99/mo' },
    ],
  },
  mcallen: {
    image: '/images/gallery/dumbbell-rack.png',
    imageAlt: 'Paradise Gym McAllen 20,000 sq ft training floor',
    eyebrow: 'McAllen, Texas',
    meta: '1001 N. Jackson Road, McAllen, TX 78501 · Open 5am – Midnight',
    specs: [
      { label: 'The Floor', value: '20,000 Sq Ft' },
      { label: 'Hours', value: '5am – Midnight' },
      { label: 'Membership', value: 'From $39.99/mo' },
    ],
  },
}

export function ClubHero({ locationId }: { locationId: LocationId }) {
  const location = LOCATIONS[locationId]
  const copy = HERO_COPY[locationId]

  return (
    <section
      id={locationId}
      className="relative isolate flex min-h-[640px] scroll-mt-[var(--header-height,4rem)] flex-col justify-end overflow-hidden bg-obsidian text-alabaster lg:min-h-[760px]"
    >
      <Image
        src={copy.image}
        alt={copy.imageAlt}
        fill
        priority
        sizes="100vw"
        className="photo-luxury object-cover object-[center_68%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,11,12,0.86)_0%,rgba(11,11,12,0.52)_55%,rgba(11,11,12,0.34)_100%),linear-gradient(180deg,rgba(11,11,12,0.35)_0%,rgba(11,11,12,0.20)_40%,rgba(11,11,12,0.92)_100%)]"
      />

      <div className="relative z-[2] mx-auto w-full max-w-[1320px] px-[22px] pb-11 pt-[72px] lg:px-14 lg:pb-14 lg:pt-[110px]">
        <div className="mb-[18px] flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-sm text-alabaster/80 underline underline-offset-4 hover:text-champagne"
          >
            Change location
          </Link>
          <p
            data-testid={locationId === 'mcallen' ? 'mcallen-opening' : undefined}
            className="inline-flex min-h-11 items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-champagne"
          >
            {locationId === 'mcallen' ? (
              <>
                <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-champagne" />
                <span>
                  {copy.eyebrow} · {MCALLEN_NOW_OPEN_LABEL}
                </span>
              </>
            ) : (
              copy.eyebrow
            )}
          </p>
        </div>

        <h1 className="mb-[18px] max-w-[780px] font-heading text-[43px] font-light leading-[1.04] tracking-[-0.02em] text-alabaster lg:mb-[22px] lg:text-[84px]">
          Paradise Gym
          <br />
          <em className="font-normal italic">{location.name}</em>
        </h1>

        <p className="mb-2.5 font-heading text-[22px] italic text-alabaster lg:text-[26px]">
          Where Strength Meets Aesthetics
        </p>
        <p className="mb-8 max-w-[500px] text-sm text-champagne-stone">{copy.meta}</p>

        <Rise delay={0.12} fade={false}>
          <div data-hero-cta="" className="flex flex-wrap gap-3">
            <NeonButton
              href={`#${SECTION_IDS.pricing}`}
              testId="hero-join"
              className="min-h-12 w-full bg-[#F7F5F0] px-7 opacity-100 sm:w-auto"
            >
              Get Membership →
            </NeonButton>
            <a
              href={`#${SECTION_IDS.amenities}`}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-sm border border-alabaster/45 bg-transparent px-7 text-[12px] font-medium uppercase tracking-[0.16em] text-alabaster transition-colors duration-200 hover:border-alabaster hover:bg-white/10 sm:w-auto"
            >
              Explore Amenities
            </a>
          </div>
        </Rise>
      </div>

      <div className="relative z-[2] border-t border-[var(--rule-dark)] bg-obsidian/72 backdrop-blur-sm">
        <div className="mx-auto grid max-w-[1320px] grid-cols-3 gap-3 px-[22px] py-[18px] lg:px-14">
          {copy.specs.map((spec) => (
            <div key={spec.label}>
              <span className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-champagne-stone">
                {spec.label}
              </span>
              <strong
                className={cn(
                  'block text-sm font-medium tabular-nums text-alabaster lg:text-base'
                )}
              >
                {spec.value}
              </strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
