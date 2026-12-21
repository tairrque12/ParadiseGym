import '@/tests/mocks/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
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
        { name: /get membership →/i }
      )
    )
    await user.click(screen.getByRole('link', { name: CONTACT.phone }))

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

    const phoneCall = vi
      .mocked(track)
      .mock.calls.find((call) => call[0] === 'phone_click')
    expect(JSON.stringify(phoneCall)).not.toMatch(/956|tel:|@/)
  })

  it('records membership and tour submits from the reachable Harlingen club flow', async () => {
    const user = userEvent.setup()
    renderHarlingen()

    await user.click(screen.getByTestId('request-membership'))
    await user.type(screen.getByLabelText(/first name/i), 'Alex')
    await user.type(screen.getByLabelText(/last name/i), 'Rivera')
    await user.type(screen.getByLabelText(/email/i), 'alex@example.com')
    await user.type(screen.getByLabelText(/phone/i), '956-244-6692')
    await user.type(screen.getByLabelText(/age/i), '28')
    await user.selectOptions(screen.getByLabelText(/membership type/i), 'one_month')
    await user.click(screen.getByRole('button', { name: /submit request/i }))

    await screen.findByText(/request received/i)
    expect(track).toHaveBeenCalledWith('membership_request_submitted', {
      location: 'harlingen',
    })

    await user.click(screen.getByRole('button', { name: /done/i }))
    await user.click(screen.getByTestId('request-tour'))
    expect(track).toHaveBeenCalledWith('tour_cta_click', {
      location: 'harlingen',
      placement: 'section',
    })

    await user.type(screen.getByLabelText(/first name/i), 'Elena')
    await user.type(screen.getByLabelText(/last name/i), 'Rivera')
    await user.type(screen.getByLabelText(/email/i), 'elena@example.com')
    await user.type(screen.getByLabelText(/phone/i), '956-244-6692')
    const days = within(
      screen.getByRole('group', { name: /preferred day/i })
    ).getAllByRole('button')
    await user.click(days[days.length - 1])
    await user.click(screen.getByRole('button', { name: '10:00 AM' }))
    await user.click(screen.getByRole('button', { name: /request tour/i }))

    await waitFor(() => {
      expect(track).toHaveBeenCalledWith('tour_request_submitted', {
        location: 'harlingen',
      })
    })

    const serialized = JSON.stringify(vi.mocked(track).mock.calls)
    expect(serialized).not.toContain('alex@example.com')
    expect(serialized).not.toContain('elena@example.com')
    expect(serialized).not.toContain('956-244-6692')
  })

  it('records McAllen join clicks and the footer phone tap', async () => {
    const user = userEvent.setup()
    renderMcAllen()

    await user.click(screen.getByTestId('header-cta'))
    await user.click(
      within(document.getElementById('pricing') as HTMLElement).getByRole(
        'link',
        { name: /start membership →/i }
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
