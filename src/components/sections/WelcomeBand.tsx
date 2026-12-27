import Link from 'next/link'
import { LOCATION_LIST, type GymLocation } from '@/lib/locations'
import { FROM_PRICE } from '@/lib/membership-options'
import { SECTION_IDS } from '@/lib/sections'

/**
 * The banner on the gym wall, as the last thing you read before joining. Without
 * a location it links to both gyms.
 */
export function WelcomeBand({ location }: { location?: GymLocation }) {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="overflow-hidden bg-vinyl text-night"
    >
      <span aria-hidden className="led" />
      <div className="px-5 pb-10 pt-10 md:px-8 lg:px-10 lg:pb-14 lg:pt-14">
        <h2
          id="welcome-heading"
          className="sign text-[clamp(3.5rem,18.5vw,6rem)] md:whitespace-nowrap md:text-[9.4vw]"
        >
          Welcome to Paradise
        </h2>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 lg:mt-8">
          {(location ? [location] : LOCATION_LIST).map((club) => (
            <Link
              key={club.id}
              href={`${club.href}#${SECTION_IDS.pricing}`}
              className="btn btn-ink max-sm:w-full"
            >
              See {club.name} memberships
            </Link>
          ))}
          <p className="text-lg font-semibold text-white">{FROM_PRICE} + tax</p>
        </div>
      </div>
    </section>
  )
}
