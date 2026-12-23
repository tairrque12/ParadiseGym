'use client'

import type { ReactNode } from 'react'
import { HashScrollHandler } from '@/components/hash-scroll-handler'
import { MobileActionBar } from '@/components/mobile-action-bar'
import { PostHogAnalytics } from '@/components/posthog-analytics'
import { PromoProvider } from '@/context/promo-context'

export function Providers({
  children,
  promoDaysLeft = null,
}: {
  children: ReactNode
  promoDaysLeft?: number | null
}) {
  return (
    <PromoProvider initialDaysLeft={promoDaysLeft}>
      <PostHogAnalytics />
      <HashScrollHandler />
      {children}
      <MobileActionBar />
    </PromoProvider>
  )
}
