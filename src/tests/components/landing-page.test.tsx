import '@/tests/mocks/react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import Home from '@/app/page'
import { getMapsUrl } from '@/lib/maps'
import { SECTION_IDS } from '@/lib/sections'
import { Providers } from '@/components/providers'
import {
  CHECKOUT_NOTE,
  joinUrl,
  LOCATIONS,
  MCALLEN_PATH,
  LOCATION_LIST,
} from '@/lib/locations'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

function renderHome() {
  return render(
    <Providers>
      <Home />
    </Providers>
  )
}

describe('Landing page', () => {
  it('renders all section anchors on the landing page', () => {
    renderHome()

    for (const id of Object.values(SECTION_IDS)) {
      if (id === SECTION_IDS.tour) continue
      expect(document.getElementById(id)).toBeInTheDocument()
    }
    expect(document.getElementById(SECTION_IDS.tour)).not.toBeInTheDocument()

    expect(document.getElementById('gallery')).not.toBeInTheDocument()
  })

  it('numbers every amenity that is on the page', () => {
    renderHome()

    const amenities = within(document.getElementById('amenities') as HTMLElement)
    expect(amenities.getAllByText(/^\d{2}$/).map((node) => node.textContent)).toEqual([
      '01',
      '02',
      '03',
    ])
  })

  it('links membership externally and does not offer a tour', () => {
    renderHome()

    const heroJoin = screen.getByTestId('hero-join')
    expect(heroJoin).toHaveTextContent('Get Membership →')
    expect(heroJoin).toHaveClass('bg-[#F7F5F0]', 'opacity-100')
    expect(heroJoin).toHaveAttribute('href', joinUrl('harlingen', 'hero'))
    expect(heroJoin).toHaveAttribute('target', '_blank')
    expect(heroJoin).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getAllByText(CHECKOUT_NOTE).length).toBeGreaterThan(0)
    expect(screen.queryByText(/abc fitness/i)).not.toBeInTheDocument()
    expect(screen.getByText(/open today/i)).toBeInTheDocument()
    expect(screen.getAllByText(LOCATIONS.harlingen.address).length).toBeGreaterThan(0)
    expect(screen.getByText('From $39.99/mo')).toBeInTheDocument()
    expect(screen.queryByTestId('header-cta')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /request membership/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /book a free tour/i })).not.toBeInTheDocument()
    expect(screen.queryByTestId('opening-banner')).not.toBeInTheDocument()
  })

  it('routes to the McAllen page from the header location toggle', () => {
    renderHome()

    expect(screen.queryByTestId('location-announcement')).not.toBeInTheDocument()
    const switcher = within(
      screen.getAllByRole('navigation', { name: /gym locations/i })[0]
    )
    expect(switcher.getByRole('link', { name: /mcallen/i })).toHaveAttribute(
      'href',
      MCALLEN_PATH
    )
    expect(switcher.getByRole('link', { name: /harlingen/i })).not.toHaveAttribute(
      'aria-current'
    )
  })

  it('shows a separate address and membership link for each gym', () => {
    renderHome()

    const chooser = within(screen.getByRole('region', { name: 'Choose your Paradise Gym' }))
    for (const location of LOCATION_LIST) {
      const card = within(chooser.getByRole('article', { name: location.name }))
      expect(card.getByRole('link', { name: location.address })).toHaveAttribute(
        'href',
        getMapsUrl(location.address, 'desktop')
      )
      expect(card.getByRole('link', { name: `View ${location.name} memberships` })).toHaveAttribute(
        'href',
        `${location.href}#pricing`
      )
    }
  })

  it('preserves the Harlingen sections below the chooser', () => {
    renderHome()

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

    expect(screen.queryByText(/hours coming soon/i)).not.toBeInTheDocument()
    expect(screen.queryByTestId('grand-opening-note')).not.toBeInTheDocument()
    expect(
      screen.queryByTestId('new-location-announcement')
    ).not.toBeInTheDocument()
    expect(
      screen.queryByText(/pre-sale membership options/i)
    ).not.toBeInTheDocument()
  })
})
