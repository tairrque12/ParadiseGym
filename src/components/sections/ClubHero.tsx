import Image from 'next/image'
import { CityName } from '@/components/city-name'
import { EnrollmentHeroNote } from '@/components/enrollment-promo'
import { MapAddressLink } from '@/components/map-address-link'
import { OpenStatus } from '@/components/open-status'
import { TrackedLocationLink } from '@/components/tracked-location-link'
import { LOCATIONS, type LocationId } from '@/lib/locations'
import { MCALLEN_NOW_OPEN_LABEL } from '@/lib/mcallen-opening'
import { SECTION_IDS } from '@/lib/sections'
import { cn } from '@/lib/utils'

const HERO: Record<
  LocationId,
  {
    /** Harlingen is the black room, McAllen the green one. */
    ground: string
    cta: string
    city: string
    image: string
    imageAlt: string
    imagePosition: string
    floor: string
  }
> = {
  harlingen: {
    ground: 'bg-night',
    cta: 'btn-vinyl',
    city: 'text-[18.6vw] md:text-[13.6vw] min-[1500px]:text-[204px]',
    image: '/images/gallery/training-floor.png',
    imageAlt: 'Paradise Gym Harlingen training floor',
    imagePosition: 'object-[center_72%]',
    floor: '7,500 Sq Ft',
  },
  mcallen: {
    ground: 'bg-vinyl',
    cta: 'btn-ink',
    city: 'text-[24vw] md:text-[16.4vw] min-[1500px]:text-[246px]',
    image: '/images/gallery/dumbbell-rack.png',
    imageAlt: 'Paradise Gym dumbbell rack and Welcome to Paradise banner',
    imagePosition: 'object-[center_60%]',
    floor: '20,000 Sq Ft',
  },
}

export function ClubHero({ locationId }: { locationId: LocationId }) {
  const location = LOCATIONS[locationId]
  const hero = HERO[locationId]

  const facts = [
    { label: 'The floor', value: hero.floor },
    { label: 'Weekdays', value: '5am – Midnight' },
    { label: 'Membership', value: 'From $39.99/mo' },
  ]

  return (
    <section
      id={locationId}
      className={cn(
        'relative isolate overflow-hidden pt-[var(--header-height,4rem)] text-white',
        hero.ground
      )}
    >
      <div className="mx-auto flex max-w-[1500px] flex-col md:min-h-[min(760px,calc(100svh-10rem))] md:justify-end">
        <div className="relative h-[44svh] min-h-[280px] w-full md:absolute md:inset-y-0 md:right-0 md:-z-10 md:h-auto md:w-[46%]">
          <Image
            src={hero.image}
            alt={hero.imageAlt}
            fill
            priority
            sizes="(min-width: 768px) 46vw, 100vw"
            className={cn('photo-floor object-cover', hero.imagePosition)}
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(11,11,12,0.6)_100%)]"
          />
        </div>

        <div className="relative px-5 pb-9 md:px-8 md:pb-12 md:pt-14 lg:px-10">
          {locationId === 'mcallen' ? (
            <p
              data-testid="mcallen-opening"
              className="absolute -top-28 left-5 rounded-[6px] bg-night px-3 py-2 text-[15px] font-semibold md:static md:mb-5 md:w-fit"
            >
              {MCALLEN_NOW_OPEN_LABEL}
            </p>
          ) : null}
          <h1 className="sign hang -mt-[0.9em] text-[19.6vw] md:mt-0 md:text-[13.6vw]">
            <span className="mb-[0.15em] block text-[clamp(1.75rem,3.6vw,3.5rem)]">
              Paradise Gym
            </span>{' '}
            <span className={cn('block whitespace-nowrap', hero.city)}>
              <CityName id={locationId} />
            </span>
          </h1>

          <div className="mt-6 md:mt-8 md:max-w-[46%]">
            <p className="text-xl font-semibold lg:text-2xl">
              Where Strength Meets Aesthetics
            </p>
            <div className="mt-3">
              <OpenStatus />
            </div>
            <MapAddressLink address={location.address} location={locationId} />
            <EnrollmentHeroNote />

            <div data-hero-cta="" className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={`#${SECTION_IDS.pricing}`}
                data-testid="hero-join"
                className={cn('btn w-full sm:w-auto', hero.cta)}
              >
                Get membership
              </a>
              <TrackedLocationLink
                href="/"
                location={locationId}
                source="change_location"
                className="btn btn-line w-full sm:w-auto"
              >
                Change location
              </TrackedLocationLink>
            </div>
          </div>
        </div>
      </div>

      <span aria-hidden className="led led-on relative z-[2]" />
      <dl className="bg-night">
        <div className="mx-auto grid max-w-[1500px] grid-cols-[auto_auto_auto] justify-between gap-3 md:grid-cols-3 px-5 py-5 md:px-8 lg:px-10 lg:py-7">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-[13px] text-steel lg:text-base">{fact.label}</dt>
              <dd className="font-heading text-[clamp(0.9375rem,2.6vw,2.25rem)] leading-tight">
                {fact.value}
              </dd>
            </div>
          ))}
        </div>
      </dl>
    </section>
  )
}
