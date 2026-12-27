'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import {
  trackLocationSelected,
  type AnalyticsLocation,
  type LocationSource,
} from '@/lib/analytics'

type TrackedLocationLinkProps = ComponentProps<typeof Link> & {
  location: AnalyticsLocation
  source: LocationSource
}

export function TrackedLocationLink({
  location,
  source,
  onClick,
  ...props
}: TrackedLocationLinkProps) {
  return (
    <Link
      {...props}
      onClick={(event) => {
        trackLocationSelected({ location, source })
        onClick?.(event)
      }}
    />
  )
}
