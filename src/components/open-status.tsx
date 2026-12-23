'use client'

import { useEffect, useState } from 'react'
import { getOpenStatus, type OpenStatus as Status } from '@/lib/open-status'
import { cn } from '@/lib/utils'

/** Server and first client render show the posted hours; the live status follows. */
export function OpenStatus({ className }: { className?: string }) {
  const [status, setStatus] = useState<Status | null>(null)

  useEffect(() => {
    const update = () => setStatus(getOpenStatus())
    update()
    const timer = window.setInterval(update, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <span
      data-testid="open-status"
      className={cn('inline-flex items-center gap-2.5 font-semibold', className)}
    >
      <span
        aria-hidden
        className={cn(
          'size-2.5 shrink-0 rounded-full',
          status?.state === 'open'
            ? 'bg-led shadow-[0_0_10px_rgba(46,232,146,0.9)]'
            : 'border-2 border-current'
        )}
      />
      {status?.label ?? 'Weekdays 5am to midnight'}
    </span>
  )
}
