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
import { Mark } from '@/components/Mark'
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
import { TrackedPhoneLink } from '@/components/tracked-phone-link'
import {
  trackJoinOnlineClick,
  trackLocationSelected,
  trackPhoneClick,
  type JoinSource,
  type LocationSource,
} from '@/lib/analytics'
import { setRootStyle, toggleRootAttribute, watchMedia } from '@/lib/dom'
import { cn } from '@/lib/utils'

const DESKTOP_NAV_QUERY = '(min-width: 1024px)'

const HEADER_LINKS = NAV_LINKS.filter((link) => link.href !== GALLERY_PATH)

function useHeaderHeight(headerRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const header = headerRef.current
    if (!header) return

    const apply = () => {
      setRootStyle('--header-height', `${header.offsetHeight}px`)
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
  pathname,
  onNavigate,
  className,
  source,
}: {
  activeId?: LocationId
  pathname: string
  onNavigate?: () => void
  className?: string
  source: Extract<LocationSource, 'header_toggle' | 'mobile_menu'>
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
            onClick={() => {
              // Gallery and privacy mark Harlingen current in the header, but
              // choosing either club from those pages is still a club selection.
              if (pathname !== locationToggleHref(item.id)) {
                trackLocationSelected({ location: item.id, source })
              }
              onNavigate?.()
            }}
            className={cn(
              'inline-flex min-h-11 items-center px-2.5 text-[15px] font-semibold transition-colors duration-200 motion-reduce:transition-none',
              active
                ? 'border-b-[3px] border-led text-white'
                : 'border-b-[3px] border-transparent text-steel hover:text-white'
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
  // The landing page is the menu: its two doors are the only choices.
  const landing = locationChooser && pathname === '/'
  const menuJoinLabel = joinCtaLabel(location.id)
  const [menuOpen, setMenuOpen] = useState(false)
  const [hash, setHash] = useState('')

  useHeaderHeight(headerRef)

  useEffect(() => {
    toggleRootAttribute('data-menu-open', menuOpen)
    return () => toggleRootAttribute('data-menu-open', false)
  }, [menuOpen])

  // A tap that landed before React was ready still opens the menu.
  useEffect(() => {
    window.__pgMenuReady = true
    if (!window.__pgMenuTapped) return
    window.__pgMenuTapped = false
    const timer = window.setTimeout(() => setMenuOpen(true), 0)
    return () => window.clearTimeout(timer)
  }, [])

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

  useEffect(
    () =>
      watchMedia(DESKTOP_NAV_QUERY, (desktop) => {
        if (desktop) setMenuOpen(false)
      }),
    []
  )

  function onSectionClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
    handleSectionNavClick(event, href)
    const hashIndex = href.indexOf('#')
    if (hashIndex !== -1) setHash(href.slice(hashIndex))
    setMenuOpen(false)
  }

  function trackJoin(source: JoinSource) {
    trackJoinOnlineClick({ location: location.id, source })
  }

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-50 border-b border-white/15 bg-night text-white"
    >
      <div
        data-testid="nav-row"
        className="mx-auto flex h-16 max-w-[1500px] flex-nowrap items-center gap-2 px-5 md:px-8 lg:px-10"
      >
        <Link
          href="/"
          aria-label="Paradise Gym home"
          data-testid="wordmark"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center gap-2.5 font-heading text-2xl uppercase leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-led"
        >
          <Mark className="h-9 w-auto text-led" />
          <span className="max-[479px]:sr-only">Paradise</span>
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
                        'px-2.5 text-[15px] font-medium tracking-normal text-steel transition-colors duration-200 hover:text-white motion-reduce:transition-none',
                        active && 'text-white'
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
          {landing ? (
            <Link
              href={GALLERY_PATH}
              className="inline-flex min-h-11 items-center px-2.5 text-[15px] font-semibold text-white underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-led"
            >
              Gallery
            </Link>
          ) : (
            <LocationToggle
              activeId={locationChooser ? undefined : location.id}
              pathname={pathname}
              source="header_toggle"
            />
          )}

          {!locationChooser && (
            <Button
              size="sm"
              nativeButton={false}
              data-testid="header-cta"
              className="hidden h-11 rounded-[6px] bg-vinyl px-6 text-base font-semibold text-white hover:bg-white hover:text-night lg:inline-flex"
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

          {landing ? null : (
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger
                data-testid="mobile-menu-button"
                aria-label="Open menu"
                className="-mr-2 inline-flex size-12 touch-manipulation items-center justify-center rounded-[6px] text-white hover:bg-white/5 active:bg-white/25 lg:hidden"
              >
                <Menu aria-hidden className="size-6" />
              </SheetTrigger>
              <SheetContent>
                <SheetHeader className="border-b border-white/10 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
                  <Link
                    href="/"
                    aria-label="Paradise Gym home"
                    className="inline-flex min-h-11 items-center gap-2.5 font-heading text-2xl uppercase leading-none"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Mark className="h-9 w-auto text-led" />
                    Paradise
                  </Link>
                  <SheetTitle className="sr-only">Menu</SheetTitle>
                  <SheetDescription className="sr-only">
                    Paradise Gym locations, pages, and membership
                  </SheetDescription>
                  {!locationChooser && (
                    <TrackedPhoneLink
                      href={location.phoneHref}
                      location={location.id}
                      source="mobile_menu"
                      aria-label="Call"
                      className="ml-auto inline-flex size-11 items-center justify-center text-white hover:bg-white/5"
                    >
                      <Phone className="size-5" />
                    </TrackedPhoneLink>
                  )}
                  <SheetClose
                    aria-label="Close menu"
                    className="ml-auto inline-flex size-11 items-center justify-center rounded-sm text-white hover:bg-white/5"
                  >
                    <X className="size-5" />
                  </SheetClose>
                </SheetHeader>

                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-4">
                  <LocationToggle
                    activeId={locationChooser ? undefined : location.id}
                    pathname={pathname}
                    onNavigate={() => setMenuOpen(false)}
                    className="mt-6 w-full justify-stretch [&_a]:flex-1 [&_a]:justify-center"
                    source="mobile_menu"
                  />
                  {!locationChooser && (
                    <p className="mt-4 text-base text-steel">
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
                                  'flex h-16 items-center font-heading text-[32px] uppercase leading-none transition-colors duration-200 motion-reduce:transition-none',
                                  active ? 'text-led' : 'text-white'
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
                        className="h-[52px] w-full rounded-[6px] bg-vinyl text-base font-semibold text-white hover:bg-white hover:text-night"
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
                        className="h-11 w-full text-base font-semibold text-white hover:bg-white/5"
                        render={<a href={location.phoneHref} />}
                        onClick={() =>
                          trackPhoneClick({
                            location: location.id,
                            source: 'mobile_menu',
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
                        onClick={() => {
                          trackLocationSelected({
                            location: 'harlingen',
                            source: 'mobile_menu',
                          })
                          setMenuOpen(false)
                        }}
                        className="flex min-h-11 items-center justify-center rounded-[6px] bg-vinyl text-base font-semibold text-white"
                      >
                        Choose Harlingen
                      </Link>
                      <Link
                        href={MCALLEN_PATH}
                        onClick={() => {
                          trackLocationSelected({
                            location: 'mcallen',
                            source: 'mobile_menu',
                          })
                          setMenuOpen(false)
                        }}
                        className="flex min-h-11 items-center justify-center rounded-[6px] bg-vinyl text-base font-semibold text-white"
                      >
                        Choose McAllen
                      </Link>
                    </div>
                  )}
                </SheetFooter>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>
    </header>
  )
}
