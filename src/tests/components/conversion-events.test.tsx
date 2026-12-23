import '@/tests/mocks/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { track } from '@vercel/analytics'
import Home from '@/app/page'
import HarlingenPage from '@/app/harlingen/page'
import McAllenPage from '@/app/mcallen/page'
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
    })
    expect(track).toHaveBeenCalledWith('location_selected', {
      location: 'mcallen',
    })

    const serialized = JSON.stringify(track.mock.calls)
    expect(serialized).not.toMatch(/@|email|phone|956/i)
  })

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
    await user.click(screen.getByRole('link', { name: CONTACT.phone }))
    await user.click(screen.getByRole('link', { name: `Call ${CONTACT.phone}` }))
    await user.click(
      within(screen.getByTestId('mobile-action-bar')).getByRole('link', { hidden: true })
    )

    expect(track).toHaveBeenCalledWith('join_online_click', {
      location: 'harlingen',
      placement: 'header',
    })
    expect(track).toHaveBeenCalledWith('plan_click', {
      plan: '12 Month Contract',
      location: 'harlingen',
    })
    expect(track).toHaveBeenCalledWith('phone_click', {
      location: 'harlingen',
      placement: 'footer',
    })

    expect(track).toHaveBeenCalledWith('phone_click', {
      location: 'harlingen',
      placement: 'hours',
    })
    expect(track).toHaveBeenCalledWith('join_online_click', {
      location: 'harlingen',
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
    await user.click(screen.getByRole('link', { name: LOCATIONS.mcallen.phone }))
    await user.click(screen.getByTestId('mobile-menu-button'))
    await user.click(screen.getByTestId('mobile-join'))

    expect(track).toHaveBeenCalledWith('join_online_click', {
      location: 'mcallen',
      placement: 'header',
    })
    expect(track).toHaveBeenCalledWith('join_online_click', {
      location: 'mcallen',
      placement: 'mobile_menu',
    })
    expect(track).toHaveBeenCalledWith('plan_click', {
      plan: 'Month to Month',
      location: 'mcallen',
    })
    expect(track).toHaveBeenCalledWith('phone_click', {
      location: 'mcallen',
      placement: 'footer',
    })
  })
})
