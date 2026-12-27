'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { TrackedJoinLink } from '@/components/tracked-join-link'
import {
  HARLINGEN_PATH,
  joinCtaLabel,
  MCALLEN_PATH,
  type LocationId,
} from '@/lib/locations'
import { FROM_PRICE } from '@/lib/membership-options'
import { GALLERY_PATH } from '@/lib/sections'
import { cn } from '@/lib/utils'

/** The gallery covers both gyms, so its bar offers both. */
const BAR_CLUBS: Record<string, readonly LocationId[] | undefined> = {
  [HARLINGEN_PATH]: ['harlingen'],
  [MCALLEN_PATH]: ['mcallen'],
  [GALLERY_PATH]: ['harlingen', 'mcallen'],
}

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
      // The section is several screens tall, so measure from the viewport, not a
      // share of the section: hide once it reaches the lower third.
      { rootMargin: '0px 0px -35% 0px' }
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
    if (!root || typeof MutationObserver === 'undefined') return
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
  const clubs = BAR_CLUBS[pathname ?? '']

  if (!clubs) return null

  const show = !heroInView && !pricingInView && !menuOpen

  return (
    <div
      data-testid="mobile-action-bar"
      hidden={!show}
      role="region"
      aria-label="Quick membership bar"
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-night px-3 pt-2.5 lg:hidden',
        'pb-[max(0.625rem,env(safe-area-inset-bottom))]',
        show && 'motion-safe:animate-mobile-bar-in motion-reduce:animate-none'
      )}
    >
      <div className="mx-auto flex max-w-lg gap-2">
        {clubs.map((id) => (
          <TrackedJoinLink
            key={id}
            location={id}
            source="sticky_bar"
            className="btn btn-vinyl flex-1 !px-2"
          >
            {joinCtaLabel(id)}
            {clubs.length === 1 ? ` · ${FROM_PRICE}` : null}
          </TrackedJoinLink>
        ))}
      </div>
    </div>
  )
}
