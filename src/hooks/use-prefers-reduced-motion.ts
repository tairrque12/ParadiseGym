'use client'

import { useEffect, useState } from 'react'
import { watchMedia } from '@/lib/dom'

export function useMinWidth(query: string): boolean {
  // Starts false so the first client render matches server HTML; resolved on mount.
  const [matches, setMatches] = useState(false)

  useEffect(() => watchMedia(query, setMatches), [query])

  return matches
}

export function usePrefersReducedMotion(): boolean {
  return useMinWidth('(prefers-reduced-motion: reduce)')
}
