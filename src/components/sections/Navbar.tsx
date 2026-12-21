'use client'

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type RefObject,
} from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Phone, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/components/ui/navigation-menu'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  HARLINGEN_PATH,
  joinCtaLabel,
  joinUrl,
  LOCATIONS,
  MCALLEN_PATH,
  type LocationId,
} from '@/lib/locations'
import { handleSectionNavClick, sectionHrefForPath } from '@/lib/section-nav'
import { GALLERY_PATH, NAV_LINKS } from '@/lib/sections'
import {
  trackJoinOnlineClick,
  trackPhoneClick,
  type JoinPlacement,
} from '@/lib/analytics'
import { cn } from '@/lib/utils'

const DESKTOP_NAV_QUERY = '(min-width: 1024px)'

const HEADER_LINKS = NAV_LINKS.filter((link) => link.href !== GALLERY_PATH)

function useHeaderHeight(headerRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const header = headerRef.current
    if (!header) return

    const apply = () => {
      document.documentElement.style.setProperty(
        '--header-height',
        `${header.offsetHeight}px`
      )
    }

    apply()
    if (typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(apply)
    observer.observe(header)
    return () => observer.disconnect()
  }, [headerRef])
}

function activeLocationId(pathname: string): LocationId {
  return pathname === MCALLEN_PATH ? 'mcallen' : 'harlingen'
}

function locationToggleHref(id: LocationId): string {
  return id === 'mcallen' ? MCALLEN_PATH : HARLINGEN_PATH
}

function isLinkActive(href: string, pathname: string, hash: string) {
  const hashIndex = href.indexOf('#')
  if (hashIndex !== -1) {
    const linkPath = href.slice(0, hashIndex) || '/'
    return pathname === linkPath && hash === href.slice(hashIndex)
  }
  return pathname === href
}

function LocationToggle({
  activeId,
  onNavigate,
  className,
}: {
  activeId?: LocationId
  onNavigate?: () => void
  className?: string
}) {
  return (
    <nav
      aria-label="Gym locations"
      data-testid="location-switcher"
      className={cn('inline-flex items-center gap-1 lg:gap-4', className)}
    >
      {(
        [
          { id: 'harlingen' as const, label: 'Harlingen' },
          { id: 'mcallen' as const, label: 'McAllen' },
        ] as const
      ).map((item) => {
        const active = activeId === item.id
        return (
          <Link
            key={item.id}
            href={locationToggleHref(item.id)}
            aria-current={active ? 'page' : undefined}
            onClick={onNavigate}
            className={cn(
              'inline-flex min-h-11 items-center px-2.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-200 motion-reduce:transition-none',
              active
                ? 'border-b-2 border-champagne text-alabaster'
                : 'border-b-2 border-transparent text-champagne-stone hover:text-alabaster'
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function Navbar({ locationChooser = false }: { locationChooser?: boolean } = {}) {
  const pathname = usePathname()
  const headerRef = useRef<HTMLElement>(null)
  const location = LOCATIONS[activeLocationId(pathname)]
  const menuJoinLabel = joinCtaLabel(location.id)
  const [menuOpen, setMenuOpen] = useState(false)
  const [hash, setHash] = useState('')

  useHeaderHeight(headerRef)

  useEffect(() => {
    const root = document.documentElement
    if (menuOpen) root.setAttribute('data-menu-open', '')
    else root.removeAttribute('data-menu-open')
    return () => root.removeAttribute('data-menu-open')
  }, [menuOpen])

  useEffect(() => {
    const sync = () => setHash(window.location.hash)
    sync()
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_NAV_QUERY)
    const closeOnDesktop = () => {
      if (media.matches) setMenuOpen(false)
    }
    closeOnDesktop()
    media.addEventListener('change', closeOnDesktop)
    return () => media.removeEventListener('change', closeOnDesktop)
  }, [])

  function onSectionClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
    handleSectionNavClick(event, href)
    const hashIndex = href.indexOf('#')
    if (hashIndex !== -1) setHash(href.slice(hashIndex))
    setMenuOpen(false)
  }

  function trackJoin(placement: JoinPlacement) {
    trackJoinOnlineClick({ location: location.id, placement })
  }

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-50 border-b border-[rgba(196,164,107,0.30)] bg-[#0B0B0C] text-alabaster shadow-[0_1px_0_rgba(196,164,107,0.30),0_10px_28px_rgba(0,0,0,0.28)]"
    >
      <div
        data-testid="nav-row"
        className="mx-auto flex h-16 max-w-7xl flex-nowrap items-center gap-2 px-4 xl:gap-3 xl:px-6"
      >
        <Link
          href="/"
          aria-label="Paradise Gym home"
          data-testid="wordmark"
          className="inline-flex min-h-11 shrink-0 items-center text-[13px] font-medium uppercase tracking-[0.28em] text-alabaster focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne/70 xl:text-sm xl:tracking-[0.34em]"
        >
          Paradise
        </Link>

        {!locationChooser ? (
          <NavigationMenu
            aria-label="Main"
            data-testid="desktop-nav"
            className="ml-2 hidden min-w-0 lg:flex"
          >
            <NavigationMenuList className="gap-1">
              {HEADER_LINKS.map((link) => {
                const href = sectionHrefForPath(link.href, pathname)
                const active = isLinkActive(href, pathname, hash)
                return (
                  <NavigationMenuItem key={link.href}>
                    <NavigationMenuLink
                      href={href}
                      active={active}
                      className={cn(
                        'px-2 text-sm font-medium tracking-normal text-alabaster/85 transition-colors duration-200 hover:text-alabaster motion-reduce:transition-none',
                        active && 'text-alabaster shadow-[inset_0_-1px_0_0_rgba(247,245,240,0.85)]'
                      )}
                      onClick={(event) => onSectionClick(event, href)}
                    >
                      {link.label}
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                )
              })}
            </NavigationMenuList>
          </NavigationMenu>
        ) : null}

        <div className="ml-auto flex shrink-0 flex-nowrap items-center gap-2">
          {locationChooser ? (
            <p className="hidden text-[11px] font-medium uppercase tracking-[0.2em] text-champagne-stone sm:block lg:hidden">
              Rio Grande Valley
            </p>
          ) : null}
          <LocationToggle
            activeId={locationChooser ? undefined : location.id}
            className={locationChooser ? 'hidden lg:inline-flex' : undefined}
          />

          {!locationChooser && (
            <Button
              size="sm"
              nativeButton={false}
              data-testid="header-cta"
              className="hidden h-11 rounded-sm bg-alabaster px-5 text-[11px] font-medium uppercase tracking-[0.16em] text-jet hover:bg-stone lg:inline-flex"
              render={
                <a
                  href={joinUrl(location.id, 'header')}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
              onClick={() => trackJoin('header')}
            >
              Join
            </Button>
          )}

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              data-testid="mobile-menu-button"
              aria-label="Open menu"
              className="inline-flex size-11 items-center justify-center text-alabaster transition-colors duration-200 hover:bg-white/5 lg:hidden motion-reduce:transition-none"
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent>
              <SheetHeader className="border-b border-white/10 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
                <Link
                  href="/"
                  aria-label="Paradise Gym home"
                  className="inline-flex min-h-11 items-center text-[13px] font-medium uppercase tracking-[0.28em] text-alabaster"
                  onClick={() => setMenuOpen(false)}
                >
                  Paradise
                </Link>
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <SheetDescription className="sr-only">
                  Paradise Gym locations, pages, and membership
                </SheetDescription>
                {!locationChooser && (
                  <a
                    href={location.phoneHref}
                    aria-label="Call"
                    className="ml-auto inline-flex size-11 items-center justify-center text-alabaster hover:bg-white/5"
                    onClick={() =>
                      trackPhoneClick({
                        location: location.id,
                        placement: 'header',
                      })
                    }
                  >
                    <Phone className="size-5" />
                  </a>
                )}
                <SheetClose
                  aria-label="Close menu"
                  className="ml-auto inline-flex size-11 items-center justify-center rounded-sm text-alabaster hover:bg-white/5"
                >
                  <X className="size-5" />
                </SheetClose>
              </SheetHeader>

              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-4">
                <LocationToggle
                  activeId={locationChooser ? undefined : location.id}
                  onNavigate={() => setMenuOpen(false)}
                  className="mt-6 w-full justify-stretch [&_a]:flex-1 [&_a]:justify-center"
                />
                {!locationChooser && (
                  <p className="mt-4 text-sm font-medium text-champagne-stone">
                    {location.name}
                    {location.id === 'mcallen' ? ' is now open' : ' gym'}
                  </p>
                )}

                {!locationChooser ? (
                  <nav aria-label="Mobile" className="mt-6">
                    <ul className="flex flex-col">
                      {HEADER_LINKS.map((link, index) => {
                        const href = sectionHrefForPath(link.href, pathname)
                        const active = isLinkActive(href, pathname, hash)
                        return (
                          <li key={link.href}>
                            {index > 0 ? <Separator className="bg-line" /> : null}
                            <Link
                              href={href}
                              aria-current={active ? 'page' : undefined}
                              onClick={(event) => onSectionClick(event, href)}
                              className={cn(
                                'flex h-[52px] items-center border-l px-4 text-base font-medium text-alabaster transition-colors duration-200 motion-reduce:transition-none',
                                active ? 'border-champagne' : 'border-transparent'
                              )}
                            >
                              {link.label}
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  </nav>
                ) : null}
              </div>

              <SheetFooter className="gap-2 border-t border-white/10 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                {!locationChooser ? (
                  <>
                    <Button
                      size="sm"
                      nativeButton={false}
                      data-testid="mobile-join"
                      className="h-11 w-full rounded-sm bg-alabaster text-sm font-medium uppercase tracking-[0.14em] text-jet hover:bg-stone"
                      render={
                        <a
                          href={joinUrl(location.id, 'mobile_menu')}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                      onClick={() => trackJoin('mobile_menu')}
                    >
                      {menuJoinLabel}
                    </Button>
                    <Button
                      variant="ghost"
                      nativeButton={false}
                      className="h-11 w-full text-sm font-medium text-alabaster hover:bg-white/5"
                      render={<a href={location.phoneHref} />}
                      onClick={() =>
                        trackPhoneClick({
                          location: location.id,
                          placement: 'mobile_menu',
                        })
                      }
                    >
                      <Phone className="size-5" />
                      Call
                    </Button>
                  </>
                ) : (
                  <div className="grid w-full gap-2">
                    <Link
                      href={HARLINGEN_PATH}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-11 items-center justify-center rounded-sm bg-alabaster text-sm font-medium uppercase tracking-[0.14em] text-jet"
                    >
                      Choose Harlingen →
                    </Link>
                    <Link
                      href={MCALLEN_PATH}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-11 items-center justify-center rounded-sm border border-white/40 text-sm font-medium uppercase tracking-[0.14em] text-alabaster"
                    >
                      Choose McAllen →
                    </Link>
                  </div>
                )}
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
