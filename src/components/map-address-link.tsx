'use client'

import { MapPin } from 'lucide-react'
import { trackDirectionsClick, type AnalyticsLocation } from '@/lib/analytics'
import { detectMapsPlatform, getMapsUrl } from '@/lib/maps'

export function MapAddressLink({
  address,
  location,
}: {
  address: string
  location: AnalyticsLocation
}) {
  return (
    <a
      href={getMapsUrl(address, 'desktop')}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => {
        trackDirectionsClick({ location, source: 'address_link' })
        if (detectMapsPlatform(navigator.userAgent) === 'ios') {
          event.currentTarget.href = getMapsUrl(address, 'ios').replace('maps://', 'https://')
        }
      }}
      className="inline-flex min-h-11 w-fit items-center gap-2 text-base leading-snug text-white underline decoration-white/50 underline-offset-4 hover:decoration-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-current"
    >
      <MapPin className="size-4 shrink-0" aria-hidden />
      <span>{address}</span>
    </a>
  )
}
