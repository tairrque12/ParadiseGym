'use client'

import { useEffect, useState } from 'react'
import { DirectionsLink } from '@/components/directions-link'
import { OpenStatus } from '@/components/open-status'
import { TrackedPhoneLink } from '@/components/tracked-phone-link'
import { getGymHoursForDate } from '@/lib/gym-hours'
import { LOCATIONS, type GymLocation } from '@/lib/locations'
import { gymClock } from '@/lib/open-status'
import { SECTION_IDS } from '@/lib/sections'
import { cn } from '@/lib/utils'

const DAY_START = 5 * 60
const DAY_LENGTH = 19 * 60

function toPercent(minutes: number) {
  return ((minutes - DAY_START) / DAY_LENGTH) * 100
}

/** Any date falling on each posted row, used to look up its open window. */
const ROWS = [
  { sample: '2026-01-05', weekdays: [1, 2, 3, 4, 5] },
  { sample: '2026-01-10', weekdays: [6] },
  { sample: '2026-01-11', weekdays: [0] },
] as const

export function HoursLocation({
  location = LOCATIONS.harlingen,
}: {
  location?: GymLocation
}) {
  const { address, hours, phone, phoneHref } = location
  const [clock, setClock] = useState<ReturnType<typeof gymClock> | null>(null)

  useEffect(() => {
    const update = () => setClock(gymClock())
    update()
    const timer = window.setInterval(update, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section
      id={SECTION_IDS.hours}
      className="bg-night py-16 text-white lg:py-28"
    >
      <div className="mx-auto grid max-w-[1500px] gap-14 px-5 md:px-8 min-[900px]:grid-cols-12 min-[900px]:gap-10 lg:px-10">
        <div className="min-[900px]:col-span-7">
          <h2 className="sign text-[clamp(2.75rem,6.6vw,6rem)]">Hours &amp; location</h2>
          <OpenStatus className="mb-8 mt-5 text-lg lg:mb-10" />

          <dl className="space-y-6">
            {hours?.map((row, index) => {
              const { sample, weekdays } = ROWS[index]
              const open = getGymHoursForDate(sample)!
              const today = clock
                ? (weekdays as readonly number[]).includes(clock.weekday)
                : false
              const left = toPercent(open.openMinutes)

              return (
                <div key={row.days}>
                  <div className="mb-2 flex items-baseline justify-between gap-4">
                    <dt className="text-lg font-semibold">{row.days}</dt>
                    <dd className="font-heading text-xl tabular-nums lg:text-2xl">
                      {row.time}
                    </dd>
                  </div>
                  <div aria-hidden className="relative h-4 rounded-[4px] bg-white/10">
                    <span
                      className={cn(
                        'absolute inset-y-0 rounded-[4px]',
                        today ? 'bg-led' : 'bg-vinyl'
                      )}
                      style={{
                        left: `${left}%`,
                        width: `${toPercent(open.closeMinutes) - left}%`,
                      }}
                    />
                    {today && clock && clock.minutes >= DAY_START ? (
                      <span
                        className="absolute -inset-y-1.5 w-1 -translate-x-1/2 rounded-full bg-white"
                        style={{ left: `${toPercent(clock.minutes)}%` }}
                      />
                    ) : null}
                  </div>
                </div>
              )
            })}
          </dl>
          <p className="mt-7 text-base text-steel">
            Call the {location.name} front desk for holiday hours.
          </p>
        </div>

        <div className="flex flex-col justify-end min-[900px]:col-span-5 min-[900px]:pl-6">
          <h3 className="text-lg font-semibold text-steel">Find us</h3>
          <p className="mb-7 mt-2 max-w-[22ch] text-balance text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-[1.1]">
            <DirectionsLink
              address={address}
              location={location.id}
              source="hours"
              className="underline-offset-8 hover:underline focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-current"
            >
              {address}
            </DirectionsLink>
          </p>
          <div className="flex flex-wrap gap-3">
            <DirectionsLink
              address={address}
              location={location.id}
              source="directions_button"
              className="btn btn-vinyl max-sm:w-full"
            >
              Get directions
            </DirectionsLink>
            <TrackedPhoneLink
              href={phoneHref}
              location={location.id}
              source="hours"
              className="btn btn-line max-sm:w-full"
            >
              Call {phone}
            </TrackedPhoneLink>
          </div>
        </div>
      </div>
    </section>
  )
}
