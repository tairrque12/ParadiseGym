'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { promoDaysLeft } from '@/lib/promo'

const PromoContext = createContext<number | null>(null)

/**
 * Starts from the server's answer so the HTML matches, then follows the clock,
 * so a cached page or an open tab drops the offer when it ends.
 */
export function PromoProvider({
  initialDaysLeft,
  children,
}: {
  initialDaysLeft: number | null
  children: ReactNode
}) {
  const [daysLeft, setDaysLeft] = useState(initialDaysLeft)

  useEffect(() => {
    const update = () => setDaysLeft(promoDaysLeft())
    update()
    const timer = window.setInterval(update, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  return <PromoContext.Provider value={daysLeft}>{children}</PromoContext.Provider>
}

/** Days left on the no-enrollment-fee offer, or null when it is over. */
export function usePromoDaysLeft() {
  return useContext(PromoContext)
}
