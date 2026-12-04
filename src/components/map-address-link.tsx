'use client'

import { MapPin } from 'lucide-react'
import { detectMapsPlatform, getMapsUrl } from '@/lib/maps'

export function MapAddressLink({ address }: { address: string }) {
  return (
    <a
      href={getMapsUrl(address, 'desktop')}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => {
        if (detectMapsPlatform(navigator.userAgent) === 'ios') {
          event.currentTarget.href = getMapsUrl(address, 'ios').replace('maps://', 'https://')
        }
      }}
      className="inline-flex min-h-11 w-fit items-center gap-2 text-sm leading-snug text-white/85 underline decoration-white/40 underline-offset-4 hover:text-neon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon"
    >
      <MapPin className="size-4 shrink-0 text-neon" aria-hidden />
      <span>{address}</span>
    </a>
  )
}
