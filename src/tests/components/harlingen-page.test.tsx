import '@/tests/mocks/react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import HarlingenPage from '@/app/harlingen/page'
import { SECTION_IDS } from '@/lib/sections'
import { Providers } from '@/components/providers'
import {
  CHECKOUT_NOTE,
  joinUrl,
  LOCATIONS,
} from '@/lib/locations'

vi.mock('next/navigation', () => ({ usePathname: () => '/harlingen' }))

function renderHarlingen() {
  return render(
    <Providers>
      <HarlingenPage />
    </Providers>
  )
}

describe('Harlingen club page', () => {
  it('renders all section anchors on the Harlingen page', () => {
    renderHarlingen()

    for (const id of Object.values(SECTION_IDS)) {
      if (id === SECTION_IDS.tour) continue
      expect(document.getElementById(id)).toBeInTheDocument()
    }
    expect(document.getElementById(SECTION_IDS.tour)).not.toBeInTheDocument()
    expect(document.getElementById('gallery')).not.toBeInTheDocument()
  })

  it('numbers every amenity that is on the page', () => {
    renderHarlingen()

    const amenities = within(document.getElementById('amenities') as HTMLElement)
    expect(amenities.getAllByText(/^\d{2}$/).map((node) => node.textContent)).toEqual([
      '01',
      '02',
      '03',
    ])
  })

  it('links membership externally and does not offer a tour', () => {
    renderHarlingen()

    const heroJoin = screen.getByTestId('hero-join')
    expect(heroJoin).toHaveTextContent('Get Membership →')
    expect(heroJoin).toHaveClass('bg-alabaster')
    expect(heroJoin).toHaveAttribute('href', joinUrl('harlingen', 'hero'))
    expect(heroJoin).toHaveAttribute('target', '_blank')
    expect(heroJoin).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getAllByText(CHECKOUT_NOTE).length).toBeGreaterThan(0)
    expect(screen.queryByText(/abc fitness/i)).not.toBeInTheDocument()
    expect(screen.getByText(/open today/i)).toBeInTheDocument()
    expect(screen.getAllByText(LOCATIONS.harlingen.address).length).toBeGreaterThan(0)
    expect(screen.getByText('From $39.99/mo')).toBeInTheDocument()
    expect(screen.getByTestId('header-cta')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /request membership/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /book a free tour/i })).not.toBeInTheDocument()
    expect(screen.queryByTestId('opening-banner')).not.toBeInTheDocument()
  })

  it('preserves Harlingen membership and hours content', () => {
    renderHarlingen()

    expect(screen.getByText('Recurring')).toBeInTheDocument()
    expect(screen.getByText('Week Pass')).toBeInTheDocument()
    expect(screen.queryByText('Day Pass')).not.toBeInTheDocument()
    expect(screen.queryByText('$17.99')).not.toBeInTheDocument()
    expect(screen.getAllByText('Mon – Fri').length).toBeGreaterThan(0)
    expect(
      within(document.getElementById('hours') as HTMLElement).getByText(
        LOCATIONS.harlingen.address
      )
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /change location/i })).toHaveAttribute(
      'href',
      '/'
    )
  })
})
