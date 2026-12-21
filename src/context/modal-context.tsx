'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { usePathname } from 'next/navigation'
import {
  analyticsLocation,
  trackTourCtaClick,
  type AnalyticsLocation,
  type TourPlacement,
} from '@/lib/analytics'

export type ActiveModal = 'tour' | 'membership' | null

type ModalContextValue = {
  activeModal: ActiveModal
  location: AnalyticsLocation
  membershipType: string
  openTourModal: (placement: TourPlacement) => void
  openMembershipModal: (membershipType?: string) => void
  closeModal: () => void
}

const ModalContext = createContext<ModalContextValue | null>(null)

export function ModalProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [activeModal, setActiveModal] = useState<ActiveModal>(null)
  const [membershipType, setMembershipType] = useState('')
  const location = analyticsLocation(pathname ?? '/')

  const openTourModal = useCallback(
    (placement: TourPlacement) => {
      trackTourCtaClick({
        location,
        placement,
      })
      setActiveModal('tour')
    },
    [location]
  )

  const openMembershipModal = useCallback((nextType?: string) => {
    setMembershipType(nextType ?? '')
    setActiveModal('membership')
  }, [])

  const closeModal = useCallback(() => {
    setActiveModal(null)
    setMembershipType('')
  }, [])

  const value = useMemo(
    () => ({
      activeModal,
      location,
      membershipType,
      openTourModal,
      openMembershipModal,
      closeModal,
    }),
    [
      activeModal,
      location,
      membershipType,
      openTourModal,
      openMembershipModal,
      closeModal,
    ]
  )

  return (
    <ModalContext.Provider value={value}>{children}</ModalContext.Provider>
  )
}

export function useModal() {
  const context = useContext(ModalContext)
  if (!context) {
    throw new Error('useModal must be used within ModalProvider')
  }
  return context
}
