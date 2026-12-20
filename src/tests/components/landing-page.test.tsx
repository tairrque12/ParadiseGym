import '@/tests/mocks/react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import Home from '@/app/page'
import { Providers } from '@/components/providers'
import {
  HARLINGEN_PATH,
  MCALLEN_PATH,
} from '@/lib/locations'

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
    expect(screen.queryByText(/\$/)).not.toBeInTheDocument()
  })

  it('routes to the McAllen page from the header location toggle', () => {
    renderHome()

    const switcher = within(
      screen.getAllByRole('navigation', { name: /gym locations/i })[0]
    )
    expect(switcher.getByRole('link', { name: /mcallen/i })).toHaveAttribute(
      'href',
      MCALLEN_PATH
    )
    expect(switcher.getByRole('link', { name: /harlingen/i })).toHaveAttribute(
      'href',
      HARLINGEN_PATH
    )
    expect(switcher.getByRole('link', { name: /harlingen/i })).not.toHaveAttribute(
      'aria-current'
    )
  })

  it('shows photographic doors with Choose CTAs for each gym', () => {
    renderHome()

    const doors = screen.getAllByRole('article')
    expect(doors).toHaveLength(2)

    const harlingen = within(screen.getByRole('article', { name: 'Harlingen' }))
    expect(harlingen.getByText(/01 \/ 7,500 sq ft/i)).toBeInTheDocument()
    expect(harlingen.getByText(/original club/i)).toBeInTheDocument()
    expect(
      harlingen.getByText('6201 FM 106, Unit 16A, Harlingen, TX 78550')
    ).toBeInTheDocument()
    expect(
      harlingen.getByRole('link', { name: /choose harlingen/i })
    ).toHaveAttribute('href', HARLINGEN_PATH)
    expect(harlingen.getByRole('img')).toHaveAttribute(
      'alt',
      'Paradise Gym Harlingen floor'
    )

    const mcallen = within(screen.getByRole('article', { name: 'McAllen' }))
    expect(mcallen.getByText(/02 \/ 20,000 sq ft/i)).toBeInTheDocument()
    expect(mcallen.getByText(/now open/i)).toBeInTheDocument()
    expect(
      mcallen.getByText('1001 N. Jackson Road, McAllen, TX 78501')
    ).toBeInTheDocument()
    expect(
      mcallen.getByRole('link', { name: /choose mcallen/i })
    ).toHaveAttribute('href', MCALLEN_PATH)
    expect(mcallen.getByRole('img')).toHaveAttribute(
      'alt',
      'Paradise Gym McAllen floor'
    )
  })

  it('exposes Equinox hover/focus classes without nested door links', () => {
    renderHome()

    const locations = document.getElementById('locations')
    expect(locations?.className).toContain('group/doors')

    for (const id of ['harlingen', 'mcallen'] as const) {
      const door = screen.getByTestId(`chooser-door-${id}`)
      expect(door.className).toContain('group/door')

      const link = screen.getByTestId(`chooser-door-link-${id}`)
      expect(link.tagName).toBe('A')
      expect(link).toHaveAttribute(
        'href',
        id === 'harlingen' ? HARLINGEN_PATH : MCALLEN_PATH
      )
      expect(link.querySelectorAll('a')).toHaveLength(0)
      expect(door.querySelectorAll('a')).toHaveLength(1)

      const photo = door.querySelector('img')
      expect(photo?.className).toContain('group-hover/door:scale-[1.06]')
      expect(photo?.className).toContain('motion-reduce:transform-none')

      const frame = within(door).getByTestId('chooser-door-champagne-frame')
      expect(frame.className).toContain('group-hover/door:border-[#C4A46B]')
      expect(frame.className).toContain('motion-reduce:transition-none')

      const dimmer = within(door).getByTestId('chooser-door-dimmer')
      expect(dimmer.className).toContain(
        'md:group-hover/doors:bg-[rgba(11,11,12,0.45)]'
      )
      expect(dimmer.className).toContain('md:group-hover/door:bg-transparent')
    }
  })
})
