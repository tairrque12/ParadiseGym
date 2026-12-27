'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { safely } from '@/lib/dom'
import { recordWebPageLoadMetric } from '@/lib/metrics'
import {
  handlePostHogPathChange,
  initPostHog,
} from '@/lib/posthog'

/**
 * Defer reading PerformanceNavigationTiming.duration until after the window
 * `load` event, via `setTimeout(..., 0)`, so duration is finalized. Soft
 * navigations (document already complete) still use the same deferred tick.
 */
function schedulePageLoadMetric(
  pathname: string,
  onScheduled: (timerId: number) => void
): () => void {
  let timerId: number | undefined

  const run = () => {
    timerId = window.setTimeout(() => {
      // A failed metric must not surface as an unhandled rejection
      Promise.resolve(recordWebPageLoadMetric(pathname)).catch(() => {})
    }, 0)
    onScheduled(timerId)
  }

  if (document.readyState === 'complete') {
    run()
    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId)
    }
  }

  window.addEventListener('load', run)
  return () => {
    window.removeEventListener('load', run)
    if (timerId !== undefined) window.clearTimeout(timerId)
  }
}

export function PostHogAnalytics() {
  const pathname = usePathname()

  useEffect(() => {
    safely(() => void initPostHog())
  }, [])

  useEffect(() => {
    if (!pathname) return
    safely(() => handlePostHogPathChange(pathname))

    let loadTimerId: number | undefined
    const cleanup = schedulePageLoadMetric(pathname, (id) => {
      loadTimerId = id
    })

    return () => {
      cleanup()
      if (loadTimerId !== undefined) window.clearTimeout(loadTimerId)
    }
  }, [pathname])

  return null
}
