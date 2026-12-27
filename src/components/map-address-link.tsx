import { MapPin } from 'lucide-react'
import { DirectionsLink } from '@/components/directions-link'
import type { AnalyticsLocation, DirectionsSource } from '@/lib/analytics'
import { cn } from '@/lib/utils'

export function MapAddressLink({
  address,
  label = address,
  location,
  source = 'address_link',
  className,
}: {
  address: string
  label?: string
  location: AnalyticsLocation
  source?: DirectionsSource
  className?: string
}) {
  return (
    <DirectionsLink
      address={address}
      location={location}
      source={source}
      className={cn(
        'inline-flex min-h-11 w-fit items-center gap-2 text-base leading-snug text-white underline decoration-white/50 underline-offset-4 hover:decoration-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-current',
        className
      )}
    >
      <MapPin className="size-4 shrink-0" aria-hidden />
      <span>{label}</span>
    </DirectionsLink>
  )
}
