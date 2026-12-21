'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { recordWebPageLoadMetric } from '@/lib/metrics'
import {
  handlePostHogPathChange,
  initPostHog,
} from '@/lib/posthog'

export function PostHogAnalytics() {
  const pathname = usePathname()

  useEffect(() => {
    initPostHog()
  }, [])

  useEffect(() => {
    if (!pathname) return
    handlePostHogPathChange(pathname)
    void recordWebPageLoadMetric(pathname)
  }, [pathname])

  return null
}
