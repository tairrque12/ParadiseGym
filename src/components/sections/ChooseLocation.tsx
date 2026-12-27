'use client'

import Image from 'next/image'
import Link from 'next/link'
import { CityName } from '@/components/city-name'
import { EnrollmentNote, EnrollmentPromo } from '@/components/enrollment-promo'
import { MapAddressLink } from '@/components/map-address-link'
import { OpenStatus } from '@/components/open-status'
import { TrackedJoinLink } from '@/components/tracked-join-link'
import { usePromoDaysLeft } from '@/context/promo-context'
import { trackLocationSelected } from '@/lib/analytics'
import { LOCATIONS, type LocationId } from '@/lib/locations'
import { FROM_PRICE } from '@/lib/membership-options'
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
    <div className="flex size-[112px] shrink-0 md:size-[148px] items-start justify-end xl:size-[184px]">
      <div
        className="flex items-end border-[3px] border-led bg-night/60 p-1.5 md:p-2 leading-none text-white lg:p-2.5"
        style={{ width: `${side}%`, height: `${side}%` }}
      >
        <span className="font-heading text-base md:text-xl lg:text-[26px]">
          {sqft.toLocaleString('en-US')}{' '}
          <span className="block font-sans text-xs font-medium md:text-[13px]">sq ft</span>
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
          promo ? 'py-4 md:py-5' : 'pb-6 pt-7 lg:pb-8 lg:pt-9'
        )}
      >
        <h1
          id="choose-location-heading"
          className={cn(
            'sign hang',
            promo ? 'text-[7.3vw] md:text-[3.7vw]' : 'text-[11vw] md:text-[6.2vw]'
          )}
        >
          Choose your Paradise Gym{' '}
          <span className={cn('block text-white', promo && 'md:inline')}>
            in Harlingen or <CityName id="mcallen" />
          </span>
        </h1>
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
              className="group/door relative isolate flex flex-col justify-between gap-5 overflow-hidden lg:justify-end border-b border-night p-5 text-white transition-[flex-grow] duration-500 ease-out last:border-b-0 md:focus-within:grow-[1.3] motion-reduce:transition-none md:min-h-[500px] md:basis-0 md:grow md:border-b-0 md:p-8 md:hover:grow-[1.3] lg:p-10 lg:pb-8"
            >
              <Image
                src={door.image}
                alt={door.imageAlt}
                fill
                priority
                sizes="(min-width: 768px) 58vw, 100vw"
                className={cn('photo-floor -z-30 object-cover', door.imagePosition)}
              />
              <div
                aria-hidden
                className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,rgba(11,11,12,0.3)_0%,rgba(11,11,12,0.1)_25%,rgba(11,11,12,0.92)_75%)]"
              />
              <div
                aria-hidden
                data-testid="chooser-door-dimmer"
                className="pointer-events-none absolute inset-0 -z-10 transition-colors duration-500 motion-reduce:transition-none md:group-hover/doors:bg-night/55 md:group-hover/door:!bg-transparent"
              />

              {/* Beside the city name on wide screens, so the buttons stay in view */}
              <div className="flex items-start justify-between gap-4 lg:absolute lg:inset-x-10 lg:top-8">
                <span className="rounded-[6px] bg-night px-3 py-2 text-[15px] font-semibold">
                  {door.note}
                </span>
                <FloorSquare sqft={location.sqft} />
              </div>

              <div>
                <OpenStatus className="mb-2 text-[15px] md:mb-3" />
                <h2
                  id={`${door.id}-location-card`}
                  className="sign mb-3 text-[clamp(3.25rem,17vw,5rem)] md:mb-4 md:text-[clamp(3.25rem,6.6vw,7rem)]"
                >
                  <CityName id={door.id} />
                </h2>
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-heading text-[1.75rem] leading-tight lg:text-4xl">
                    {FROM_PRICE}
                  </span>
                  <span className="text-base font-semibold">+ tax</span>
                </p>
                <EnrollmentNote className="text-led" />
                <p className="mt-2 text-base text-steel">{door.amenities}</p>
                <MapAddressLink
                  address={location.address}
                  label={door.address}
                  location={door.id}
                  source="chooser_door"
                  className="relative z-[2] text-[15px]"
                />

                <div className="mt-2 grid grid-cols-2 gap-3 sm:max-w-md">
                  {/* Stretched over the door, so the photo opens the club page too. A press
                      transform would shrink that area to the button and lose the click. */}
                  <Link
                    href={location.href}
                    data-testid={`chooser-door-link-${door.id}`}
                    aria-label={`Explore Club: ${location.name}`}
                    className="btn border-2 border-white !px-3 after:absolute after:inset-0 after:z-[1] after:content-[''] hover:bg-white hover:text-night active:transform-none active:bg-white active:text-night"
                    onClick={() =>
                      trackLocationSelected({
                        location: door.id,
                        source: 'chooser_door',
                      })
                    }
                  >
                    Explore Club
                  </Link>
                  <TrackedJoinLink
                    location={door.id}
                    source="chooser_door"
                    data-testid={`chooser-door-join-${door.id}`}
                    aria-label={`Join Online: ${location.name}`}
                    className="btn btn-vinyl relative z-[2] !px-3"
                  >
                    Join Online
                  </TrackedJoinLink>
                </div>
              </div>
            </article>
          )
        })}
      </main>
    </div>
  )
}
