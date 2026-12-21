'use client'

import { useCallback } from 'react'
import { TrackedPhoneLink } from '@/components/tracked-phone-link'
import { LOCATIONS, type GymLocation } from '@/lib/locations'
import { detectMapsPlatform, getMapsUrl } from '@/lib/maps'
import { SECTION_IDS } from '@/lib/sections'

function splitAddress(address: string) {
  const match = address.match(/^(.+),\s*([^,]+,\s*[A-Z]{2}\s+\d{5})$/)
  if (!match) {
    return { street: address, cityLine: '' }
  }
  return { street: match[1], cityLine: match[2] }
}

export function HoursLocation({
  location = LOCATIONS.harlingen,
}: {
  location?: GymLocation
}) {
  const { address, hours, phone, phoneHref } = location
  const { street, cityLine } = splitAddress(address)
  const weekdayHours =
    hours?.find((row) => /mon/i.test(row.days))?.time ?? '5am – Midnight'

  const openMaps = useCallback(() => {
    const platform = detectMapsPlatform(navigator.userAgent)
    const url = getMapsUrl(address, platform)
    window.open(url, '_blank', 'noopener,noreferrer')
  }, [address])

  return (
    <section
      id={SECTION_IDS.hours}
      className="relative scroll-mt-24 border-b border-[rgba(247,245,240,0.08)] bg-[#131316] py-[72px] text-alabaster lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-[22px] lg:px-14">
        <div className="mb-11 flex max-w-[680px] flex-col gap-3.5 lg:mb-16">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-champagne">
            Visit The Club
          </p>
          <h2 className="font-heading text-[40px] font-light leading-[1.06] tracking-[-0.015em] lg:text-[62px]">
            Hours &amp; location
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 min-[900px]:grid-cols-2 min-[900px]:gap-16">
          <div className="border-t border-[rgba(247,245,240,0.08)] pt-6">
            <h3 className="mb-2.5 font-heading text-[30px] font-normal text-alabaster">
              Gym hours
            </h3>
            <p className="mb-2 text-xl font-medium text-alabaster">{weekdayHours}</p>
            {hours ? (
              <dl className="mb-5 space-y-1 text-sm text-champagne-stone">
                {hours.map((row) => (
                  <div key={row.days} className="flex justify-between gap-4">
                    <dt>{row.days}</dt>
                    <dd className="tabular-nums text-alabaster">{row.time}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <p className="mb-5 text-sm text-champagne-stone">
              Call the {location.name} front desk for holiday or weekend hours.
            </p>
            <TrackedPhoneLink
              href={phoneHref}
              location={location.id}
              placement="hours"
              className="inline-flex min-h-12 items-center justify-center rounded-sm border border-[rgba(247,245,240,0.42)] bg-transparent px-7 text-[12px] font-medium uppercase tracking-[0.16em] text-alabaster focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              Call {phone}
            </TrackedPhoneLink>
          </div>

          <div className="border-t border-[rgba(247,245,240,0.08)] pt-6">
            <h3 className="mb-2.5 font-heading text-[30px] font-normal text-alabaster">
              Find us
            </h3>
            <p className="mb-2 text-xl font-medium text-alabaster">{street}</p>
            <p className="mb-1 text-sm text-champagne-stone">{cityLine}</p>
            <p className="mb-5 text-sm text-champagne-stone">{address}</p>
            <button
              type="button"
              onClick={openMaps}
              className="inline-flex min-h-12 items-center justify-center rounded-sm border border-[rgba(247,245,240,0.42)] bg-transparent px-7 text-[12px] font-medium uppercase tracking-[0.16em] text-alabaster focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              Get directions →
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
