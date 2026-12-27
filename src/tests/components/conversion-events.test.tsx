import '@/tests/mocks/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { track } from '@vercel/analytics'
import Home from '@/app/page'
import GalleryPage from '@/app/gallery/page'
import HarlingenPage from '@/app/harlingen/page'
import McAllenPage from '@/app/mcallen/page'
import PrivacyPage from '@/app/privacy/page'
import { Providers } from '@/components/providers'
import { CONTACT } from '@/lib/contact'
import { LOCATIONS } from '@/lib/locations'

const usePathname = vi.hoisted(() => vi.fn(() => '/harlingen'))

vi.mock('next/navigation', () => ({ usePathname }))

vi.mock('@vercel/analytics', () => ({
  track: vi.fn(),
}))

function renderHome() {
  usePathname.mockReturnValue('/')
  return render(
    <Providers>
      <Home />
    </Providers>
  )
}

function renderHarlingen() {
  usePathname.mockReturnValue('/harlingen')
  return render(
    <Providers>
      <HarlingenPage />
    </Providers>
  )
}

function renderMcAllen() {
  usePathname.mockReturnValue('/mcallen')
  return render(
    <Providers>
      <McAllenPage />
    </Providers>
  )
}

function renderGallery() {
  usePathname.mockReturnValue('/gallery')
  return render(
    <Providers>
      <GalleryPage />
    </Providers>
  )
}

function renderPrivacy() {
  usePathname.mockReturnValue('/privacy')
  return render(
    <Providers>
      <PrivacyPage />
    </Providers>
  )
}

describe('conversion events', () => {
  beforeEach(() => {
    vi.mocked(track).mockClear()
    usePathname.mockReturnValue('/harlingen')
  })

  it('records location_selected from the root chooser with non-PII location only', async () => {
    const user = userEvent.setup()
    renderHome()

    await user.click(screen.getByTestId('chooser-door-link-harlingen'))
    await user.click(screen.getByTestId('chooser-door-link-mcallen'))

    expect(track).toHaveBeenCalledWith('location_selected', {
      location: 'harlingen',
      source: 'chooser_door',
    })
    expect(track).toHaveBeenCalledWith('location_selected', {
      location: 'mcallen',
      source: 'chooser_door',
    })

    const serialized = JSON.stringify(track.mock.calls)
    expect(serialized).not.toMatch(/@|email|phone|956/i)
  })

  it('records location_selected from the header toggle, mobile menu, change location, and footer switch', async () => {
    const user = userEvent.setup()
    renderGallery()

    const headerSwitcher = within(
      screen.getAllByRole('navigation', { name: /gym locations/i })[0]
    )
    await user.click(headerSwitcher.getByRole('link', { name: /mcallen/i }))
    expect(track).toHaveBeenCalledWith('location_selected', {
      location: 'mcallen',
      source: 'header_toggle',
    })

    await user.click(screen.getByTestId('mobile-menu-button'))
    await user.click(screen.getByRole('link', { name: 'Choose Harlingen' }))
    expect(track).toHaveBeenCalledWith('location_selected', {
      location: 'harlingen',
      source: 'mobile_menu',
    })

    cleanup()
    vi.mocked(track).mockClear()
    renderHarlingen()

    const clubHeaderSwitcher = within(
      screen.getAllByRole('navigation', { name: /gym locations/i })[0]
    )
    await user.click(clubHeaderSwitcher.getByRole('link', { name: /mcallen/i }))
    expect(track).toHaveBeenCalledWith('location_selected', {
      location: 'mcallen',
      source: 'header_toggle',
    })

    await user.click(screen.getByRole('link', { name: /change location/i }))
    expect(track).toHaveBeenCalledWith('location_selected', {
      location: 'harlingen',
      source: 'change_location',
    })

    await user.click(screen.getByRole('link', { name: /switch to mcallen/i }))
    expect(track).toHaveBeenCalledWith('location_selected', {
      location: 'mcallen',
      source: 'footer_switch',
    })

    await user.click(screen.getByTestId('mobile-menu-button'))
    const dialog = screen.getByRole('dialog')
    await user.click(
      within(within(dialog).getByRole('navigation', { name: /gym locations/i })).getByRole(
        'link',
        { name: /mcallen/i }
      )
    )
    expect(track).toHaveBeenCalledWith('location_selected', {
      location: 'mcallen',
      source: 'mobile_menu',
    })
  })

  it.each([
    ['gallery', renderGallery],
    ['privacy', renderPrivacy],
  ] as const)(
    'records Harlingen and McAllen header selections from the %s page',
    async (_page, renderPage) => {
      const user = userEvent.setup()
      renderPage()

      const headerSwitcher = within(
        screen.getAllByRole('navigation', { name: /gym locations/i })[0]
      )
      await user.click(headerSwitcher.getByRole('link', { name: /harlingen/i }))
      await user.click(headerSwitcher.getByRole('link', { name: /mcallen/i }))

      expect(track).toHaveBeenCalledWith('location_selected', {
        location: 'harlingen',
        source: 'header_toggle',
      })
      expect(track).toHaveBeenCalledWith('location_selected', {
        location: 'mcallen',
        source: 'header_toggle',
      })
    }
  )

  it('records Harlingen membership clicks and the footer phone tap', async () => {
    const user = userEvent.setup()
    renderHarlingen()

    await user.click(screen.getByTestId('header-cta'))
    await user.click(
      within(document.getElementById('pricing') as HTMLElement).getByRole(
        'link',
        { name: /get membership/i }
      )
    )
    await user.click(
      within(screen.getByRole('contentinfo')).getByRole('link', { name: CONTACT.phone })
    )
    await user.click(screen.getByRole('link', { name: `Call ${CONTACT.phone}` }))
    await user.click(
      within(screen.getByTestId('mobile-action-bar')).getByRole('link', { hidden: true })
    )

    expect(track).toHaveBeenCalledWith('join_online_click', {
      location: 'harlingen',
      source: 'header',
      placement: 'header',
    })
    expect(track).toHaveBeenCalledWith('plan_click', {
      plan: '12 Month Contract',
      location: 'harlingen',
      source: 'pricing_card',
    })
    expect(track).toHaveBeenCalledWith('phone_click', {
      location: 'harlingen',
      source: 'footer',
      placement: 'footer',
    })

    expect(track).toHaveBeenCalledWith('phone_click', {
      location: 'harlingen',
      source: 'hours',
      placement: 'hours',
    })
    expect(track).toHaveBeenCalledWith('join_online_click', {
      location: 'harlingen',
      source: 'sticky_bar',
      placement: 'mobile_bar',
    })

    const phoneCall = vi
      .mocked(track)
      .mock.calls.find((call) => call[0] === 'phone_click')
    expect(JSON.stringify(phoneCall)).not.toMatch(/956|tel:|@/)
  })

  it('records McAllen join clicks and the footer phone tap', async () => {
    const user = userEvent.setup()
    renderMcAllen()

    await user.click(screen.getByTestId('header-cta'))
    await user.click(
      within(document.getElementById('pricing') as HTMLElement).getByRole(
        'link',
        { name: /start membership/i }
      )
    )
    await user.click(
      within(screen.getByRole('contentinfo')).getByRole('link', {
        name: LOCATIONS.mcallen.phone,
      })
    )
    await user.click(screen.getByTestId('mobile-menu-button'))
    await user.click(screen.getByTestId('mobile-join'))

    expect(track).toHaveBeenCalledWith('join_online_click', {
      location: 'mcallen',
      source: 'header',
      placement: 'header',
    })
    expect(track).toHaveBeenCalledWith('join_online_click', {
      location: 'mcallen',
      source: 'mobile_menu',
      placement: 'mobile_menu',
    })
    expect(track).toHaveBeenCalledWith('plan_click', {
      plan: 'Month to Month',
      location: 'mcallen',
      source: 'pricing_card',
    })
    expect(track).toHaveBeenCalledWith('phone_click', {
      location: 'mcallen',
      source: 'footer',
      placement: 'footer',
    })
  })

  it('records mobile-menu phone and Call actions, directions, and social clicks', async () => {
    const user = userEvent.setup()
    renderHarlingen()

    await user.click(screen.getByTestId('mobile-menu-button'))
    const dialog = screen.getByRole('dialog')
    await user.click(within(dialog).getByRole('link', { name: 'Call' }))
    await user.click(within(dialog).getByText('Call'))
    expect(track).toHaveBeenCalledWith('phone_click', {
      location: 'harlingen',
      source: 'mobile_menu',
      placement: 'mobile_menu',
    })
    expect(
      vi.mocked(track).mock.calls.filter((call) => call[0] === 'phone_click')
    ).toHaveLength(2)

    await user.click(within(dialog).getByRole('button', { name: /close menu/i }))
    await user.click(screen.getByRole('link', { name: /get directions/i }))
    expect(track).toHaveBeenCalledWith('directions_click', {
      location: 'harlingen',
      source: 'directions_button',
    })

    await user.click(
      within(document.getElementById('harlingen') as HTMLElement).getByRole('link', {
        name: LOCATIONS.harlingen.address,
      })
    )
    expect(track).toHaveBeenCalledWith('directions_click', {
      location: 'harlingen',
      source: 'address_link',
    })

    await user.click(screen.getByRole('link', { name: 'Instagram' }))
    await user.click(screen.getByRole('link', { name: 'TikTok' }))
    expect(track).toHaveBeenCalledWith('social_click', { network: 'instagram' })
    expect(track).toHaveBeenCalledWith('social_click', { network: 'tiktok' })

    const serialized = JSON.stringify(track.mock.calls)
    expect(serialized).not.toMatch(/@|email|956|instagram\.com|tiktok\.com/i)
  })

  it.each([
    ['home', renderHome],
    ['harlingen', renderHarlingen],
    ['mcallen', renderMcAllen],
    ['gallery', renderGallery],
    ['privacy', renderPrivacy],
  ] as const)(
    'counts every phone and map link on the %s page once, with location and source',
    async (_page, renderPage) => {
      const user = userEvent.setup()
      renderPage()
      const clubs = Object.values(LOCATIONS)

      const phones = [...document.querySelectorAll<HTMLAnchorElement>('a[href^="tel:"]')]
      const maps = [
        ...document.querySelectorAll<HTMLAnchorElement>(
          'a[href*="google.com/maps"]:not([data-testid="google-reviews-link"])'
        ),
      ]
      expect(phones.length).toBeGreaterThan(0)
      expect(maps.length).toBeGreaterThan(0)

      for (const link of [...phones, ...maps]) {
        const href = decodeURIComponent(link.href)
        const club = clubs.find((c) => href.includes(c.phoneHref) || href.includes(c.address))
        vi.mocked(track).mockClear()
        await user.click(link)

        expect(vi.mocked(track).mock.calls).toEqual([
          [
            href.startsWith('tel:') ? 'phone_click' : 'directions_click',
            expect.objectContaining({ location: club?.id, source: expect.any(String) }),
          ],
        ])
      }
    }
  )

  it('counts chooser, hero and gallery joins by source', async () => {
    const user = userEvent.setup()
    const expectJoin = (location: string, source: string) =>
      expect(track).toHaveBeenCalledWith('join_online_click', {
        location,
        source,
        placement: source,
      })

    renderHome()
    await user.click(screen.getByTestId('chooser-door-join-mcallen'))
    expectJoin('mcallen', 'chooser_door')
    expect(track).not.toHaveBeenCalledWith('location_selected', expect.anything())
    cleanup()

    renderHarlingen()
    await user.click(screen.getByTestId('hero-join'))
    expectJoin('harlingen', 'hero')
    cleanup()

    renderGallery()
    const gallery = within(screen.getByTestId('gallery-section'))
    await user.click(gallery.getByRole('link', { name: 'Join McAllen' }))
    expectJoin('mcallen', 'gallery')
    await user.click(gallery.getByRole('link', { name: 'Explore Harlingen' }))
    expect(track).toHaveBeenCalledWith('location_selected', {
      location: 'harlingen',
      source: 'gallery',
    })
  })
})
