'use client'

import type { ComponentProps } from 'react'
import { joinPlacement, trackJoinOnlineClick, type JoinSource } from '@/lib/analytics'
import { joinUrl, type LocationId } from '@/lib/locations'

type TrackedJoinLinkProps = Omit<ComponentProps<'a'>, 'href' | 'target' | 'rel'> & {
  location: LocationId
  source: JoinSource
}

/** Opens one club's online checkout. */
export function TrackedJoinLink({
  location,
  source,
  onClick,
  ...props
}: TrackedJoinLinkProps) {
  return (
    <a
      {...props}
      href={joinUrl(location, joinPlacement(source))}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => {
        trackJoinOnlineClick({ location, source })
        onClick?.(event)
      }}
    />
  )
}
