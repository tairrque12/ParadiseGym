'use client'

import type { ComponentProps } from 'react'
import {
  trackPlanClick,
  type AnalyticsLocation,
  type PlanClickSource,
} from '@/lib/analytics'

type TrackedPlanLinkProps = ComponentProps<'a'> & {
  plan: string
  location: AnalyticsLocation
  source: PlanClickSource
}

export function TrackedPlanLink({
  plan,
  location,
  source,
  onClick,
  ...props
}: TrackedPlanLinkProps) {
  return (
    <a
      {...props}
      onClick={(event) => {
        trackPlanClick({ plan, location, source })
        onClick?.(event)
      }}
    />
  )
}
