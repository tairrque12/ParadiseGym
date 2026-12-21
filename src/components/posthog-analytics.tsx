'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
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
  }, [pathname])

  return null
}
