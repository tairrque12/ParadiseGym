import '@/tests/mocks/react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import McAllenPage, { metadata } from '@/app/mcallen/page'
import { Providers } from '@/components/providers'
import { joinUrl, LOCATIONS, MCALLEN_PHONE } from '@/lib/locations'

vi.mock('next/navigation', () => ({ usePathname: () => '/mcallen' }))

function renderMcAllen() {
  return render(
    <Providers>
      <McAllenPage />
    </Providers>
  )
}

describe('McAllen page', () => {
  it('keeps the SEO title and description for McAllen', () => {
    expect(metadata.title).toBe('Paradise Gym McAllen')
    expect(metadata.description).toMatch(/1001 N\. Jackson Road/i)
    expect(metadata.description).toMatch(/5am – Midnight/i)
    expect(metadata.description).toContain(MCALLEN_PHONE)
    expect(metadata.description).not.toMatch(/coming soon|pre-?sale|opens nov/i)
  })

  it('leads with a McAllen-specific hero', () => {
    renderMcAllen()

    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent(/paradise gym/i)
    expect(heading).toHaveTextContent(/mcallen/i)
    expect(screen.getByTestId('mcallen-opening')).toHaveTextContent('Now open')
    expect(screen.getByText(/20,000 sq ft of custom-built/i)).toBeInTheDocument()
  })

  it('shows now-open copy instead of a live countdown', () => {
    renderMcAllen()

    expect(screen.getByTestId('mcallen-opening')).toHaveTextContent('Now open')
    expect(screen.queryByText(/grand opening date — coming soon/i)).not.toBeInTheDocument()
    expect(screen.queryByTestId('presale-countdown')).not.toBeInTheDocument()
    expect(screen.queryByText(/opening in/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/\bdays left\b/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/pre-?sale/i)).not.toBeInTheDocument()
  })

  it('places the pricing section directly after the hero', () => {
    renderMcAllen()

    const sections = Array.from(
      document.querySelectorAll('main > section')
    ) as HTMLElement[]

    expect(sections.length).toBeGreaterThan(2)
    expect(sections[1]).toHaveAttribute('id', 'pricing')
    expect(
      within(sections[1]).getByRole('heading', {
        name: /membership options/i,
      })
    ).toBeInTheDocument()
  })

  it('links all three membership options to the McAllen club signup', () => {
    renderMcAllen()

    const pricing = within(document.getElementById('pricing') as HTMLElement)
    const links = pricing.getAllByRole('link')
    expect(links).toHaveLength(3)

    for (const [name, price, slug] of [
      [/1 year paid in full/i, '$499.99', '1_year_paid_in_full'],
      [/12 month contract/i, '$39.99/mo', '12_month_contract'],
      [/month to month/i, '$49.99/mo', 'month_to_month'],
    ] as const) {
      const link = pricing.getByRole('link', { name })
      expect(link).toHaveAttribute('href', joinUrl('mcallen', slug))
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      expect(link).toHaveTextContent(price)
      expect(link).toHaveTextContent(
        slug === '12_month_contract' ? /get membership →/i : /start membership →/i
      )
      if (slug === '12_month_contract') {
        expect(link).toHaveTextContent('Recommended')
        expect(link).toHaveTextContent('Amount due today $43.29')
      } else {
        expect(link).not.toHaveTextContent(/due today/i)
      }
      expect(link).not.toHaveTextContent(/\$30/)
    }

    expect(pricing.queryByText('Week Pass')).not.toBeInTheDocument()
    expect(pricing.queryByText('Day Pass')).not.toBeInTheDocument()
    expect(pricing.queryByText('One Month')).not.toBeInTheDocument()
  })

  it('sends the hero CTA to the McAllen signup', () => {
    renderMcAllen()

    const heroJoin = screen.getByTestId('hero-join')
    expect(heroJoin).toHaveTextContent('Get Membership →')
    expect(heroJoin).toHaveClass('bg-[#F7F5F0]')
    expect(heroJoin).toHaveAttribute('href', joinUrl('mcallen', 'hero'))
    expect(heroJoin.getAttribute('href')).toContain('club=32367')
    expect(heroJoin).toHaveAttribute('target', '_blank')
    expect(screen.queryByRole('button', { name: /book a free tour/i })).not.toBeInTheDocument()
    expect(screen.getByTestId('mcallen-opening')).toHaveTextContent('Now open')
    expect(screen.queryByRole('img', { name: /shower/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Showers' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Change location' })).toHaveAttribute('href', '/#locations')
    expect(screen.getByRole('link', { name: 'Change location' })).toHaveClass('min-h-11')
    expect(screen.getByTestId('mcallen-opening').parentElement).toHaveClass('gap-3')
    expect(heroJoin).toHaveClass('opacity-100')
    expect(screen.queryByText(/abc fitness/i)).not.toBeInTheDocument()
    expect(heroJoin).not.toHaveTextContent(/due today/i)
  })

  it('shows McAllen hours and address instead of Harlingen details', () => {
    renderMcAllen()

    const hours = within(document.getElementById('hours') as HTMLElement)
    expect(hours.getByText('Mon – Fri')).toBeInTheDocument()
    expect(hours.getByText('5am – Midnight')).toBeInTheDocument()
    expect(hours.getByText('Saturday')).toBeInTheDocument()
    expect(hours.getByText('8am – 8pm')).toBeInTheDocument()
    expect(hours.getByText('Sunday')).toBeInTheDocument()
    expect(hours.getByText('9am – 5pm')).toBeInTheDocument()
    expect(hours.getByText(LOCATIONS.mcallen.address)).toBeInTheDocument()
    expect(hours.queryByText(/hours coming soon/i)).not.toBeInTheDocument()
    expect(
      screen.queryByText(LOCATIONS.harlingen.address)
    ).not.toBeInTheDocument()

    const contact = within(
      screen.getByRole('heading', { name: /contact/i }).parentElement as HTMLElement
    )
    expect(contact.getByRole('link', { name: MCALLEN_PHONE })).toHaveAttribute(
      'href',
      'tel:+19563285077'
    )
    expect(contact.queryByRole('link', { name: LOCATIONS.harlingen.phone })).not.toBeInTheDocument()
  })

  it('marks McAllen as the current location in the shared switcher', () => {
    renderMcAllen()

    const switcher = within(
      screen.getAllByRole('navigation', { name: /gym locations/i })[0]
    )
    expect(switcher.getByRole('link', { name: /mcallen/i })).toHaveAttribute(
      'aria-current',
      'page'
    )
    expect(
      switcher.getByRole('link', { name: /harlingen/i })
    ).not.toHaveAttribute('aria-current')
  })

  it('does not promote itself with the McAllen marquee banner', () => {
    renderMcAllen()

    expect(
      screen.queryByTestId('location-announcement')
    ).not.toBeInTheDocument()
  })

  it('keeps the shared amenities and reviews sections', () => {
    renderMcAllen()

    expect(document.getElementById('amenities')).toBeInTheDocument()
    expect(document.getElementById('reviews')).toBeInTheDocument()

    const amenities = within(document.getElementById('amenities') as HTMLElement)
    expect(amenities.getAllByText(/^\d{2}$/).map((node) => node.textContent)).toEqual([
      '01',
      '02',
    ])
    expect(amenities.getByRole('heading', { name: 'Infrared Saunas' })).toBeInTheDocument()
    expect(amenities.getByRole('heading', { name: 'Posing Room' })).toBeInTheDocument()
  })
})
