'use client'

import Image from 'next/image'
import Link from 'next/link'
import { trackLocationSelected } from '@/lib/analytics'
import { HARLINGEN_PATH, MCALLEN_PATH } from '@/lib/locations'
import { cn } from '@/lib/utils'

const DOORS = [
  {
    id: 'harlingen' as const,
    href: HARLINGEN_PATH,
    eyebrow: '01 / 7,500 Sq Ft',
    status: 'Original Club',
    city: 'Harlingen',
    address: '6201 FM 106, Unit 16A, Harlingen, TX 78550',
    meta: '5am – Midnight · Showers · Infrared Sauna · Posing Room',
    cta: 'Choose Harlingen',
    image: '/images/gallery/gym-floor.png',
    imageAlt: 'Paradise Gym Harlingen floor',
  },
  {
    id: 'mcallen' as const,
    href: MCALLEN_PATH,
    eyebrow: '02 / 20,000 Sq Ft',
    status: 'Now Open',
    city: 'McAllen',
    address: '1001 N. Jackson Road, McAllen, TX 78501',
    meta: '5am – Midnight · Infrared Sauna · Posing Room',
    cta: 'Choose McAllen',
    image: '/images/gallery/dumbbell-rack.png',
    imageAlt: 'Paradise Gym McAllen floor',
  },
] as const

export function ChooseLocation() {
  return (
    <div className="flex min-h-svh flex-col pt-[var(--header-height,4rem)]">
      <section
        aria-labelledby="choose-location-heading"
        className="chooser-intro border-b border-[var(--rule-dark)] px-[22px] pb-9 pt-6 text-center lg:px-12 lg:pb-[30px] lg:pt-8"
      >
        <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-champagne">
          Two Clubs · 5am – Midnight
        </p>
        <h1
          id="choose-location-heading"
          className="mx-auto mb-2.5 max-w-[720px] font-heading text-[42px] font-light leading-[1.04] tracking-[-0.02em] text-alabaster lg:mb-2 lg:text-[64px]"
        >
          Choose your <em className="font-normal italic">Paradise Gym</em>
        </h1>
        <p className="mx-auto max-w-[540px] text-sm text-champagne-stone">
          Select your location to explore amenities, hours, and membership options.
        </p>
      </section>

      <main
        id="locations"
        className="group/doors grid flex-1 grid-cols-1 md:grid-cols-2"
      >
        {DOORS.map((door, index) => (
          <article
            key={door.id}
            aria-labelledby={`${door.id}-location-card`}
            data-testid={`chooser-door-${door.id}`}
            className={cn(
              'group/door relative flex min-h-[360px] flex-col justify-between overflow-hidden px-6 py-7 md:min-h-[600px] md:px-14 md:pb-[52px] md:pt-10',
              index === 0
                ? 'border-b border-[var(--rule-dark)] md:border-b-0 md:border-r'
                : 'border-b border-[var(--rule-dark)] md:border-b-0'
            )}
          >
            {/* Single accessible link for the whole door — no nested anchors */}
            <Link
              href={door.href}
              aria-label={`${door.cta} →`}
              data-testid={`chooser-door-link-${door.id}`}
              className="absolute inset-0 z-[3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-champagne"
              onClick={() => trackLocationSelected({ location: door.id })}
            />

            <Image
              src={door.image}
              alt={door.imageAlt}
              fill
              priority
              sizes="(min-width: 900px) 50vw, 100vw"
              className="photo-luxury object-cover object-[center_76%] transition-transform duration-500 ease-out motion-reduce:transform-none motion-reduce:transition-none group-hover/door:scale-[1.06] group-focus-within/door:scale-[1.06]"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,12,0.74)_0%,rgba(11,11,12,0.36)_28%,rgba(11,11,12,0.52)_55%,rgba(11,11,12,0.93)_100%)] transition-opacity duration-500 ease-out motion-reduce:transition-none group-hover/door:opacity-55 group-focus-within/door:opacity-55"
            />
            {/* Sibling dimmer: darkens non-active doors on desktop when either door is hovered/focused */}
            <div
              aria-hidden
              data-testid="chooser-door-dimmer"
              className="pointer-events-none absolute inset-0 z-[1] bg-transparent transition-colors duration-500 ease-out motion-reduce:transition-none md:group-hover/doors:bg-[rgba(11,11,12,0.45)] md:group-focus-within/doors:bg-[rgba(11,11,12,0.45)] md:group-hover/door:bg-transparent md:group-focus-within/door:bg-transparent"
            />
            {/* Inset champagne hairline — lives inside overflow:hidden so it stays visible */}
            <div
              aria-hidden
              data-testid="chooser-door-champagne-frame"
              className="pointer-events-none absolute inset-0 z-[4] border-2 border-transparent transition-colors duration-500 ease-out motion-reduce:transition-none group-hover/door:border-[#C4A46B] group-focus-within/door:border-[#C4A46B]"
            />

            <div className="relative z-[2] flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.2em] text-alabaster">
              <span>{door.eyebrow}</span>
              <span className="text-champagne">{door.status}</span>
            </div>

            <div className="relative z-[2]">
              <h2
                id={`${door.id}-location-card`}
                className="mb-3 font-heading text-[50px] font-light leading-none tracking-[-0.02em] text-alabaster lg:mb-3.5 lg:text-[76px]"
              >
                {door.city}
              </h2>
              <p className="mb-1 text-sm text-alabaster">{door.address}</p>
              <p className="mb-6 text-xs uppercase tracking-[0.08em] text-champagne-stone lg:mb-[30px]">
                {door.meta}
              </p>
              {/* Visual CTA — decorative; the door Link above is the sole interactive target */}
              <span
                aria-hidden
                className={cn(
                  'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm px-7 text-center text-[12px] font-medium uppercase tracking-[0.16em] lg:w-auto lg:min-w-[240px]',
                  'bg-[#F7F5F0] text-[#0B0B0C] transition-colors duration-300 ease-out motion-reduce:transition-none',
                  'group-hover/door:bg-[#C4A46B] group-hover/door:text-[#0B0B0C]',
                  'group-focus-within/door:bg-[#C4A46B] group-focus-within/door:text-[#0B0B0C]'
                )}
              >
                {door.cta}
                <span className="inline-block transition-transform duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none group-hover/door:translate-x-1 group-focus-within/door:translate-x-1">
                  →
                </span>
              </span>
            </div>
          </article>
        ))}
      </main>
    </div>
  )
}
