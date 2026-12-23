'use client'

import type { ComponentProps } from 'react'
import { trackSocialClick, type SocialNetwork } from '@/lib/analytics'

type TrackedSocialLinkProps = ComponentProps<'a'> & {
  network: SocialNetwork
}

export function TrackedSocialLink({
  network,
  onClick,
  ...props
}: TrackedSocialLinkProps) {
  return (
    <a
      {...props}
      onClick={(event) => {
        trackSocialClick({ network })
        onClick?.(event)
      }}
    />
  )
}
