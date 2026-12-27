import '@/tests/mocks/react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import McAllenPage, { metadata } from '@/app/mcallen/page'
import { Providers } from '@/components/providers'
import { joinUrl, LOCATIONS, MCALLEN_PHONE } from '@/lib/locations'
import { GOOGLE_REVIEWS } from '@/lib/reviews'
import { SECTION_IDS } from '@/lib/sections'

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
    expect(metadata.title).toBe(
      'Paradise Gym McAllen, TX — 20,000 Sq Ft Strength Gym & Sauna'
    )
    expect(metadata.description).toMatch(/1001 N\. Jackson Road/i)
    expect(metadata.description).toMatch(/5am – Midnight/i)
    expect(metadata.description).toContain(MCALLEN_PHONE)
    expect(metadata.description).not.toMatch(/coming soon|pre-?sale|opens nov/i)
    expect(metadata.description).not.toMatch(/Harlingen/i)
    const ogAlt = metadata.openGraph?.images
    const alt =
      Array.isArray(ogAlt) && typeof ogAlt[0] === 'object' && ogAlt[0] && 'alt' in ogAlt[0]
        ? String(ogAlt[0].alt)
        : ''
    expect(alt).toMatch(/McAllen/i)
    expect(alt).not.toMatch(/Harlingen/i)
  })

  it('leads with a McAllen-specific photographic hero', () => {
    renderMcAllen()

    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent(/paradise gym/i)
    expect(heading).toHaveTextContent(/mcallen/i)
    expect(screen.getByTestId('mcallen-opening')).toHaveTextContent(/now open/i)
    expect(
      screen.getByRole('img', { name: /dumbbell rack and welcome to paradise/i })
    ).toHaveClass('photo-floor')
    expect(screen.getAllByText(/20,000 Sq Ft/i).length).toBeGreaterThan(0)
  })

  it('shows now-open copy instead of a live countdown', () => {
    renderMcAllen()

    expect(screen.getByTestId('mcallen-opening')).toHaveTextContent(/now open/i)
    expect(screen.queryByText(/grand opening date — coming soon/i)).not.toBeInTheDocument()
    expect(screen.queryByTestId('presale-countdown')).not.toBeInTheDocument()
    expect(screen.queryByText(/opening in/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/\bdays left\b/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/pre-?sale/i)).not.toBeInTheDocument()
  })

  it('places amenities directly after the hero, then membership', () => {
    renderMcAllen()

    const sections = Array.from(
      document.querySelectorAll('main > section')
    ) as HTMLElement[]

    expect(sections.length).toBeGreaterThan(2)
    expect(sections[1]).toHaveAttribute('id', 'amenities')
    expect(sections[2]).toHaveAttribute('id', 'pricing')
    expect(
      within(sections[2]).getByRole('heading', {
        name: /membership options/i,
      })
    ).toBeInTheDocument()
  })

  it('links all single-club membership options to the McAllen club signup', () => {
    renderMcAllen()

    const pricing = within(document.getElementById('pricing') as HTMLElement)
    const links = pricing.getAllByRole('link', { name: /join|membership/i })
    expect(links).toHaveLength(5)

    for (const link of links) {
      expect(link).toHaveAttribute('href', expect.stringContaining('club=32367'))
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }

    expect(pricing.getByText('12 Month Contract')).toBeInTheDocument()
    expect(pricing.getByText('Month to Month')).toBeInTheDocument()
    expect(pricing.getByText('1 Year Paid in Full')).toBeInTheDocument()
    expect(pricing.getByText('One Month')).toBeInTheDocument()
    expect(pricing.getByText('Week Pass')).toBeInTheDocument()
    expect(pricing.getByText('Recommended')).toBeInTheDocument()
    expect(pricing.queryByText('Day Pass')).not.toBeInTheDocument()
    expect(pricing.queryByText('$17.99')).not.toBeInTheDocument()
    expect(pricing.queryByText(/all-?club|both gyms/i)).not.toBeInTheDocument()
  })

  it('sends the hero CTA to checkout and keeps Change location reachable', () => {
    renderMcAllen()

    const heroJoin = screen.getByTestId('hero-join')
    expect(heroJoin).toHaveTextContent('Join McAllen online')
    expect(heroJoin).toHaveAttribute('href', joinUrl('mcallen', 'hero'))
    expect(screen.getByTestId('hero-find-plan')).toHaveAttribute(
      'href',
      `#${screen.getByTestId('plan-picker').id}`
    )
    expect(
      within(document.getElementById('mcallen') as HTMLElement).getByText('From $39.99/mo')
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /book a free tour/i })).not.toBeInTheDocument()
    expect(screen.getByTestId('mcallen-opening')).toHaveTextContent(/now open/i)
    expect(screen.queryByRole('heading', { name: 'Showers' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Change location' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Change location' })).toHaveClass('min-h-11')
    expect(screen.queryByText(/abc fitness/i)).not.toBeInTheDocument()
  })

  it('shows McAllen hours and address instead of Harlingen details', () => {
    renderMcAllen()

    const hours = within(document.getElementById('hours') as HTMLElement)
    expect(hours.getByText('Mon – Fri')).toBeInTheDocument()
    expect(hours.getAllByText('5am – Midnight').length).toBeGreaterThan(0)
    expect(hours.getByText('Saturday')).toBeInTheDocument()
    expect(hours.getByText('8am – 8pm')).toBeInTheDocument()
    expect(hours.getByText('Sunday')).toBeInTheDocument()
    expect(hours.getByText('9am – 5pm')).toBeInTheDocument()
    expect(hours.getByText(LOCATIONS.mcallen.address)).toBeInTheDocument()
    expect(hours.queryByText(/hours coming soon/i)).not.toBeInTheDocument()
    expect(hours.queryByText(LOCATIONS.harlingen.address)).not.toBeInTheDocument()

    expect(
      screen.getAllByRole('link', { name: new RegExp(MCALLEN_PHONE) }).length
    ).toBeGreaterThan(0)
    expect(
      screen.getAllByRole('link', { name: new RegExp(MCALLEN_PHONE) })[0]
    ).toHaveAttribute('href', 'tel:+19563285077')
    expect(
      screen.queryByRole('link', { name: LOCATIONS.harlingen.phone })
    ).not.toBeInTheDocument()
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

  it('keeps McAllen amenities visible and omits Showers', () => {
    renderMcAllen()

    expect(document.getElementById('amenities')).toBeInTheDocument()
    const reviews = within(document.getElementById(SECTION_IDS.reviews) as HTMLElement)
    expect(reviews.getByRole('link', { name: /reviews on google/i })).toBeInTheDocument()
    const { profileUrl, reviews: quotes } = GOOGLE_REVIEWS.mcallen
    expect(reviews.getByRole('link', { name: /reviews on google/i })).toHaveAttribute(
      'href',
      profileUrl
    )
    const cards = reviews.getAllByRole('listitem')
    expect(cards).toHaveLength(6)
    cards.forEach((card, index) => {
      expect(card.querySelector('blockquote')?.textContent).toBe(quotes[index].quote)
      expect(card).toHaveTextContent(quotes[index].author)
      expect(within(card).getByRole('img', { name: '5 out of 5 stars' })).toBeVisible()
      expect(within(card).getByText('Review from Google')).toBeVisible()
    })

    const amenities = within(document.getElementById('amenities') as HTMLElement)
    expect(
      amenities.getAllByRole('heading', { level: 3 }).map((node) => node.textContent)
    ).toEqual(['Infrared saunas', 'Posing room and 20,000 sq ft floor'])
    expect(amenities.getByRole('heading', { name: 'Infrared saunas' })).toBeInTheDocument()
    expect(
      amenities.getByRole('heading', { name: /Posing Room/i })
    ).toBeInTheDocument()
    expect(amenities.queryByRole('heading', { name: 'Showers' })).not.toBeInTheDocument()

    // Zero Harlingen bleed
    expect(screen.queryByText(LOCATIONS.harlingen.address)).not.toBeInTheDocument()
    expect(joinUrl('mcallen', '12_month_contract')).toContain('club=32367')
  })
})
