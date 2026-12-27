'use client'

import Image from 'next/image'
import Link from 'next/link'
import { CityName } from '@/components/city-name'
import { EnrollmentPromo } from '@/components/enrollment-promo'
import { OpenStatus } from '@/components/open-status'
import { usePromoDaysLeft } from '@/context/promo-context'
import { trackLocationSelected } from '@/lib/analytics'
import { LOCATIONS, type LocationId } from '@/lib/locations'
import { cn } from '@/lib/utils'

const DOORS: readonly {
  id: LocationId
  note: string
  address: string
  amenities: string
  image: string
  imageAlt: string
  imagePosition: string
}[] = [
  {
    id: 'harlingen',
    note: 'The original',
    address: '6201 FM 106, Unit 16A, Harlingen, TX 78550',
    amenities: 'Showers, infrared sauna, posing room',
    image: '/images/gallery/gym-floor.png',
    imageAlt: 'Paradise Gym weight floor',
    imagePosition: 'object-[center_70%]',
  },
  {
    id: 'mcallen',
    note: 'Now open',
    address: '1001 N. Jackson Road, McAllen, TX 78501',
    amenities: 'Infrared sauna, posing room',
    image: '/images/gallery/dumbbell-rack.png',
    imageAlt: 'Paradise Gym dumbbell rack and Welcome to Paradise banner',
    imagePosition: 'object-[center_40%]',
  },
]

const LARGEST_FLOOR = Math.max(...DOORS.map((door) => LOCATIONS[door.id].sqft))

/** A square whose area is proportional to the real floor. */
function FloorSquare({ sqft }: { sqft: number }) {
  const side = Math.sqrt(sqft / LARGEST_FLOOR) * 100

  return (
    <div className="flex size-[148px] shrink-0 items-start justify-end lg:size-[184px]">
      <div
        className="flex items-end border-[3px] border-led bg-night/60 p-2 leading-none text-white lg:p-2.5"
        style={{ width: `${side}%`, height: `${side}%` }}
      >
        <span className="font-heading text-xl lg:text-[26px]">
          {sqft.toLocaleString('en-US')}{' '}
          <span className="block font-sans text-[13px] font-medium">sq ft</span>
        </span>
      </div>
    </div>
  )
}

export function ChooseLocation() {
  const promo = usePromoDaysLeft() !== null

  return (
    <div className="flex min-h-svh flex-col pt-[var(--header-height,4rem)]">
      <EnrollmentPromo />
      <section
        aria-labelledby="choose-location-heading"
        className={cn(
          'bg-vinyl px-5 text-night md:px-8 lg:px-10',
          // The offer takes the headline spot while it runs
          promo
            ? 'flex flex-wrap items-center justify-between gap-x-10 gap-y-2 py-5'
            : 'pb-6 pt-7 lg:pb-8 lg:pt-9'
        )}
      >
        <h1
          id="choose-location-heading"
          className={cn(
            'sign hang md:whitespace-nowrap',
            promo ? 'text-[7.3vw] md:text-[3.9vw]' : 'text-[13.9vw] md:text-[7.45vw]'
          )}
        >
          Choose your Paradise Gym
        </h1>
        <p className={cn(
            'text-base font-medium text-white lg:text-lg',
            !promo && 'mt-3 lg:mt-4'
          )}>
          Two gyms in the Rio Grande Valley, with floor sizes drawn to scale.
        </p>
      </section>
      <span aria-hidden className="led led-on relative z-[5]" />

      <main id="locations" className="group/doors flex flex-1 flex-col md:flex-row">
        {DOORS.map((door) => {
          const location = LOCATIONS[door.id]

          return (
            <article
              key={door.id}
              aria-labelledby={`${door.id}-location-card`}
              data-testid={`chooser-door-${door.id}`}
              className="group/door relative flex min-h-[425px] flex-col justify-between overflow-hidden border-b border-night p-5 text-white transition-[flex-grow] duration-500 ease-out last:border-b-0 md:focus-within:grow-[1.3] motion-reduce:transition-none md:min-h-[540px] md:basis-0 md:grow md:border-b-0 md:p-8 md:hover:grow-[1.3] lg:p-10"
            >
              {/* One link covers the whole door, so there are no nested anchors. */}
              <Link
                href={location.href}
                aria-label={`Choose ${location.name}`}
                data-testid={`chooser-door-link-${door.id}`}
                className="absolute inset-0 z-[3] focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-led"
                onClick={() =>
                  trackLocationSelected({
                    location: door.id,
                    source: 'chooser_door',
                  })
                }
              />

              <Image
                src={door.image}
                alt={door.imageAlt}
                fill
                priority
                sizes="(min-width: 768px) 58vw, 100vw"
                className={cn('photo-floor object-cover', door.imagePosition)}
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,12,0.25)_0%,rgba(11,11,12,0)_35%,rgba(11,11,12,0.9)_80%)]"
              />
              <div
                aria-hidden
                data-testid="chooser-door-dimmer"
                className="pointer-events-none absolute inset-0 z-[1] transition-colors duration-500 motion-reduce:transition-none md:group-hover/doors:bg-night/55 md:group-hover/door:!bg-transparent"
              />

              <div className="relative z-[2] flex items-start justify-between gap-4">
                <span className="rounded-[6px] bg-night px-3 py-2 text-[15px] font-semibold">
                  {door.note}
                </span>
                <FloorSquare sqft={location.sqft} />
              </div>

              <div className="relative z-[2]">
                <OpenStatus className="mb-3 text-[15px]" />
                <h2
                  id={`${door.id}-location-card`}
                  className="sign mb-4 text-[clamp(3.75rem,18vw,5.5rem)] md:text-[clamp(3.5rem,7.2vw,7.5rem)]"
                >
                  <CityName id={door.id} />
                </h2>
                <p className="text-base">{door.address}</p>
                <p className="mb-5 text-base text-steel">{door.amenities}</p>
                {/* Decorative: the link above is the only interactive target. */}
                <span
                  aria-hidden
                  className="btn btn-vinyl w-full group-hover/door:bg-white group-hover/door:text-night sm:w-auto sm:min-w-[220px]"
                >
                  Choose {location.name}
                </span>
              </div>
            </article>
          )
        })}
      </main>
    </div>
  )
}
