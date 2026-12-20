'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import {
  HARLINGEN_PATH,
  joinUrl,
  LOCATIONS,
  MCALLEN_PATH,
  type LocationId,
} from '@/lib/locations'
import { MEMBERSHIP_OPTIONS } from '@/lib/membership-options'
import { cn } from '@/lib/utils'

const ROUTES = new Set([HARLINGEN_PATH, MCALLEN_PATH, '/gallery'])

const fromPrice = MEMBERSHIP_OPTIONS.find(
  (option) => option.slug === '12_month_contract'
)?.price

function useHeroCtasInView(pathname: string) {
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('[data-hero-cta]'))
    if (nodes.length === 0 || typeof IntersectionObserver === 'undefined') {
      setInView(false)
      return
    }

    const visible = new Set<Element>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target)
          else visible.delete(entry.target)
        }
        setInView(visible.size > 0)
      },
      { threshold: 0 }
    )

    for (const node of nodes) observer.observe(node)
    return () => observer.disconnect()
  }, [pathname])

  return inView
}

function usePricingCtasInView(pathname: string) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const pricing = document.getElementById('pricing')
    if (!pricing || typeof IntersectionObserver === 'undefined') {
      setInView(false)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting))
      },
      { threshold: 0.15 }
    )

    observer.observe(pricing)
    return () => observer.disconnect()
  }, [pathname])

  return inView
}

function useMenuOpen() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const sync = () => setOpen(root.hasAttribute('data-menu-open'))
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(root, { attributes: true, attributeFilter: ['data-menu-open'] })
    return () => observer.disconnect()
  }, [])

  return open
}

export function MobileActionBar() {
  const pathname = usePathname()
  const heroInView = useHeroCtasInView(pathname ?? '')
  const pricingInView = usePricingCtasInView(pathname ?? '')
  const menuOpen = useMenuOpen()
  const onRoute = Boolean(pathname && ROUTES.has(pathname))
  const show = onRoute && !heroInView && !pricingInView && !menuOpen
  const locationId: LocationId =
    pathname === MCALLEN_PATH ? 'mcallen' : 'harlingen'
  const location = LOCATIONS[locationId]

  if (!onRoute) return null

  return (
    <div
      data-testid="mobile-action-bar"
      hidden={!show}
      role="region"
      aria-label="Quick membership bar"
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 h-16 border-t border-white/10 bg-obsidian px-4 backdrop-blur-xl lg:hidden',
        'pb-[env(safe-area-inset-bottom)]',
        show && 'motion-safe:animate-mobile-bar-in motion-reduce:animate-none'
      )}
    >
      <div className="mx-auto flex h-full max-w-lg items-center justify-between gap-3">
        <div className="min-w-0 text-left text-xs leading-snug text-champagne-stone">
          <strong className="block text-[13px] font-medium uppercase tracking-[0.1em] text-alabaster">
            {location.name}
          </strong>
          {fromPrice ? <span>From {fromPrice} + tax</span> : null}
        </div>
        <a
          href={joinUrl(locationId, 'mobile_bar')}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-sm bg-alabaster px-5 text-[11px] font-medium uppercase tracking-[0.16em] text-jet"
        >
          Get Membership
        </a>
      </div>
    </div>
  )
}
