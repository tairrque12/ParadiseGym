'use client'

import type { ReactNode } from 'react'
import { HashScrollHandler } from '@/components/hash-scroll-handler'
import { MobileActionBar } from '@/components/mobile-action-bar'
import { ModalHost } from '@/components/modals/modal-host'
import { PostHogAnalytics } from '@/components/posthog-analytics'
import { ModalProvider } from '@/context/modal-context'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ModalProvider>
      <PostHogAnalytics />
      <HashScrollHandler />
      {children}
      <MobileActionBar />
      <ModalHost />
    </ModalProvider>
  )
}
