'use client'

import type { ReactNode } from 'react'
import { HashScrollHandler } from '@/components/hash-scroll-handler'
import { MobileActionBar } from '@/components/mobile-action-bar'
import { PostHogAnalytics } from '@/components/posthog-analytics'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <>
      <PostHogAnalytics />
      <HashScrollHandler />
      {children}
      <MobileActionBar />
    </>
  )
}
