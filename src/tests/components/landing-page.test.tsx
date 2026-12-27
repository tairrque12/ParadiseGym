import '@/tests/mocks/react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import Home from '@/app/page'
import { Providers } from '@/components/providers'
import { joinUrl, LOCATIONS } from '@/lib/locations'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

function renderHome() {
  return render(
    <Providers>
      <Home />
    </Providers>
  )
}

describe('Location chooser home', () => {
  it('renders a pure two-door location chooser without club sections', () => {
    renderHome()

    expect(
      screen.getByRole('heading', { level: 1, name: /choose your paradise gym/i })
    ).toBeInTheDocument()
    expect(document.getElementById('locations')).toBeInTheDocument()
    expect(document.getElementById('amenities')).not.toBeInTheDocument()
    expect(document.getElementById('pricing')).not.toBeInTheDocument()
    expect(document.getElementById('reviews')).not.toBeInTheDocument()
    expect(document.getElementById('hours')).not.toBeInTheDocument()
    expect(document.getElementById('harlingen')).not.toBeInTheDocument()
    expect(screen.queryByTestId('header-cta')).not.toBeInTheDocument()
    expect(screen.queryByTestId('opening-banner')).not.toBeInTheDocument()
    expect(screen.queryByText(/abc fitness/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/all-club/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/both gyms/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/day pass/i)).not.toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toHaveTextContent(LOCATIONS.harlingen.phone)
    expect(screen.getByRole('contentinfo')).toHaveTextContent(LOCATIONS.mcallen.phone)
    expect(
      screen.getByRole('heading', { level: 1 })
    ).toHaveTextContent('Choose your Paradise Gym in Harlingen or McAllen')
  })

  it('leaves the choice to the doors instead of repeating it in the header', () => {
    renderHome()

    const header = within(screen.getByRole('banner'))
    expect(header.queryByRole('link', { name: /harlingen|mcallen/i })).not.toBeInTheDocument()
    expect(header.queryByRole('button', { name: 'Open menu' })).not.toBeInTheDocument()
    expect(header.getByRole('link', { name: 'Gallery' })).toHaveAttribute('href', '/gallery')
  })

  it.each([
    ['harlingen', '7,500 sq ft. From $39.99/mo + tax.', 'Paradise Gym weight floor'],
    [
      'mcallen',
      '20,000 sq ft. From $39.99/mo + tax.',
      'Paradise Gym dumbbell rack and Welcome to Paradise banner',
    ],
  ] as const)('gives %s one line of facts and two links', (id, facts, alt) => {
    renderHome()
    expect(screen.getAllByRole('article')).toHaveLength(2)

    const { name, href } = LOCATIONS[id]
    const door = within(screen.getByRole('article', { name }))
    expect(door.getByText(facts)).toBeInTheDocument()
    expect(door.getByRole('img')).toHaveAttribute('alt', alt)
    expect(door.getAllByRole('link')).toHaveLength(2)
    expect(door.getByRole('link', { name: `Join Online: ${name}` })).toHaveAttribute(
      'href',
      joinUrl(id, 'chooser_door')
    )
    expect(door.getByRole('link', { name: `Explore Club: ${name}` })).toHaveAttribute(
      'href',
      href
    )
  })
})
