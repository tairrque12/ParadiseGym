'use client'

import type { ComponentProps } from 'react'
import {
  trackDirectionsClick,
  type AnalyticsLocation,
  type DirectionsSource,
} from '@/lib/analytics'
import { safely } from '@/lib/dom'
import { detectMapsPlatform, getMapsUrl } from '@/lib/maps'

type DirectionsLinkProps = Omit<ComponentProps<'a'>, 'href' | 'target' | 'rel'> & {
  address: string
  location: AnalyticsLocation
  source: DirectionsSource
}

/** Every map link on the site, so every map tap is counted the same way. */
export function DirectionsLink({
  address,
  location,
  source,
  onClick,
  ...props
}: DirectionsLinkProps) {
  return (
    <a
      {...props}
      href={getMapsUrl(address, 'desktop')}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => {
        trackDirectionsClick({ location, source })
        const link = event.currentTarget
        safely(() => {
          if (detectMapsPlatform(navigator.userAgent) === 'ios') {
            link.href = getMapsUrl(address, 'ios').replace('maps://', 'https://')
          }
        })
        onClick?.(event)
      }}
    />
  )
}
