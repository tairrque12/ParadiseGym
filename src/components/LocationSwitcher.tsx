'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  HARLINGEN_PATH,
  LOCATION_LIST,
  MCALLEN_PATH,
  type LocationId,
  type LocationStatus,
} from '@/lib/locations'
import { cn } from '@/lib/utils'

const STATUS_LABEL: Record<LocationStatus, string | null> = {
  open: null,
  presale: 'Pre-sale',
}

function activeLocationId(pathname: string): LocationId | null {
  if (pathname === MCALLEN_PATH) return 'mcallen'
  if (pathname === HARLINGEN_PATH || pathname === '/gallery') return 'harlingen'
  return null
}

export function LocationSwitcher({ className }: { className?: string }) {
  const pathname = usePathname()
  const activeId = activeLocationId(pathname ?? '/')

  return (
    <nav
      aria-label="Gym locations"
      data-testid="location-switcher"
      className={cn('inline-flex min-w-0 items-center gap-1 lg:gap-4', className)}
    >
      {LOCATION_LIST.map((location) => {
        const active = location.id === activeId
        const status = STATUS_LABEL[location.status]

        return (
          <Link
            key={location.id}
            href={location.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-11 items-center justify-center gap-1.5 px-2.5 text-[11px] font-medium uppercase tracking-[0.16em] whitespace-nowrap transition-colors duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne/70 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian',
              'motion-reduce:transition-none',
              active
                ? 'border-b-2 border-champagne text-alabaster'
                : 'border-b-2 border-transparent text-champagne-stone hover:text-alabaster'
            )}
          >
            <span>{location.name}</span>
            {status ? (
              <span
                className={cn(
                  'text-[10px] font-medium uppercase tracking-wide',
                  active ? 'text-alabaster/70' : 'text-champagne-stone'
                )}
              >
                {status}
              </span>
            ) : null}
          </Link>
        )
      })}
    </nav>
  )
}
