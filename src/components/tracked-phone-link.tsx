'use client'

import type { ComponentProps } from 'react'
import {
  trackPhoneClick,
  type AnalyticsLocation,
  type PhoneSource,
} from '@/lib/analytics'

type TrackedPhoneLinkProps = ComponentProps<'a'> & {
  location: AnalyticsLocation
  source: PhoneSource
}

export function TrackedPhoneLink({
  location,
  source,
  onClick,
  ...props
}: TrackedPhoneLinkProps) {
  return (
    <a
      {...props}
      onClick={(event) => {
        trackPhoneClick({ location, source })
        onClick?.(event)
      }}
    />
  )
}
