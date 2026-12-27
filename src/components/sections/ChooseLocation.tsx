'use client'

import Image from 'next/image'
import Link from 'next/link'
import { CityName } from '@/components/city-name'
import { EnrollmentPromo } from '@/components/enrollment-promo'
import { TrackedJoinLink } from '@/components/tracked-join-link'
import { trackLocationSelected } from '@/lib/analytics'
import { LOCATIONS, type LocationId } from '@/lib/locations'
import { FROM_PRICE } from '@/lib/membership-options'
import { cn } from '@/lib/utils'

const DOORS: readonly {
  id: LocationId
  image: string
  imageAlt: string
  imagePosition: string
}[] = [
  {
    id: 'harlingen',
    image: '/images/gallery/gym-floor.png',
    imageAlt: 'Paradise Gym weight floor',
    imagePosition: 'object-[center_72%] md:object-[center_60%]',
  },
  {
    id: 'mcallen',
    image: '/images/gallery/dumbbell-rack.png',
    imageAlt: 'Paradise Gym dumbbell rack and Welcome to Paradise banner',
    imagePosition: 'object-[center_36%] md:object-[center_8%]',
  },
]

/** One screen, one choice: two gyms with a lit LED strip between them. */
export function ChooseLocation() {
  return (
    <div className="flex min-h-svh flex-col pt-[var(--header-height,4rem)]">
      <section
        aria-labelledby="choose-location-heading"
        className="flex flex-col gap-x-8 gap-y-2 px-5 pb-4 pt-5 md:flex-row md:flex-wrap md:items-center md:justify-between md:px-8 md:py-6 lg:px-10"
      >
        <h1
          id="choose-location-heading"
          className="sign whitespace-nowrap text-[min(7.4vw,3.5rem)] text-white md:text-[clamp(2.25rem,3.4vw,3.75rem)]"
        >
          Choose your Paradise Gym
          <span className="sr-only"> in Harlingen or McAllen</span>
        </h1>
        <EnrollmentPromo />
      </section>

      <main id="locations" className="doors">
        {DOORS.map((door) => {
          const location = LOCATIONS[door.id]

          return (
            <article
              key={door.id}
              aria-labelledby={`${door.id}-location-card`}
              data-testid={`chooser-door-${door.id}`}
              className={cn('door', `door-${door.id}`)}
            >
              <div className="door-photo">
                <Image
                  src={door.image}
                  alt={door.imageAlt}
                  fill
                  priority
                  sizes="(min-width: 768px) 64vw, 100vw"
                  className={cn('photo-floor object-cover', door.imagePosition)}
                />
              </div>
              <div aria-hidden className="door-shade" />

              <div className="door-copy">
                <h2
                  id={`${door.id}-location-card`}
                  className="sign text-[clamp(3.5rem,18.5vw,7rem)] md:text-[clamp(3rem,7.6vw,9.5rem)]"
                >
                  <CityName id={door.id} />
                </h2>
                <p className="mt-2 text-base font-semibold sm:text-lg lg:mt-4 lg:text-xl">
                  {location.sqft.toLocaleString('en-US')} sq ft. {FROM_PRICE} + tax.
                </p>
                <div className="mt-4 flex items-center gap-x-6 lg:mt-6">
                  <TrackedJoinLink
                    location={door.id}
                    source="chooser_door"
                    data-testid={`chooser-door-join-${door.id}`}
                    aria-label={`Join Online: ${location.name}`}
                    className="btn btn-vinyl relative z-[2] sm:px-9"
                  >
                    Join Online
                  </TrackedJoinLink>
                  {/* Stretched over the door, so the photo opens the club page too. */}
                  <Link
                    href={location.href}
                    data-testid={`chooser-door-link-${door.id}`}
                    aria-label={`Explore Club: ${location.name}`}
                    className="door-link"
                    onClick={() =>
                      trackLocationSelected({
                        location: door.id,
                        source: 'chooser_door',
                      })
                    }
                  >
                    Explore Club
                  </Link>
                </div>
              </div>
            </article>
          )
        })}

        <svg
          aria-hidden
          data-testid="chooser-seam"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="seam"
        >
          {/* Stacked faint strokes stand in for a blur, which stutters on phones */}
          {[60, 50, 41, 33, 26, 20, 15, 10].map((width) => (
            <line key={width} x1="0" y1="100" x2="100" y2="0" strokeWidth={width} opacity={0.045} />
          ))}
          <line x1="0" y1="100" x2="100" y2="0" strokeWidth={4} />
        </svg>
      </main>
    </div>
  )
}
