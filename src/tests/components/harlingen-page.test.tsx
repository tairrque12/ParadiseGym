import '@/tests/mocks/react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import HarlingenPage from '@/app/harlingen/page'
import { GOOGLE_REVIEWS } from '@/lib/reviews'
import { SECTION_IDS } from '@/lib/sections'
import { Providers } from '@/components/providers'
import { joinUrl, LOCATIONS } from '@/lib/locations'

vi.mock('next/navigation', () => ({ usePathname: () => '/harlingen' }))

function renderHarlingen() {
  return render(
    <Providers>
      <HarlingenPage />
    </Providers>
  )
}

describe('Harlingen club page', () => {
  it('renders Equinox club section anchors', () => {
    renderHarlingen()

    expect(document.getElementById(SECTION_IDS.amenities)).toBeInTheDocument()
    expect(document.getElementById(SECTION_IDS.pricing)).toBeInTheDocument()
    expect(document.getElementById(SECTION_IDS.hours)).toBeInTheDocument()
    const reviews = within(document.getElementById(SECTION_IDS.reviews) as HTMLElement)
    expect(reviews.getByRole('link', { name: /reviews on google/i })).toBeInTheDocument()
    const { profileUrl, reviews: quotes } = GOOGLE_REVIEWS.harlingen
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
    expect(document.getElementById('gallery')).not.toBeInTheDocument()
  })

  it('lists every amenity that is on the page', () => {
    renderHarlingen()

    const amenities = within(document.getElementById('amenities') as HTMLElement)
    expect(
      amenities.getAllByRole('heading', { level: 3 }).map((node) => node.textContent)
    ).toEqual(['Showers', 'Infrared saunas', 'Posing room'])
  })

  it('leads with a photographic hero and membership CTA', () => {
    renderHarlingen()

    const heroJoin = screen.getByTestId('hero-join')
    expect(heroJoin).toHaveTextContent('Join Harlingen online')
    expect(heroJoin).toHaveAttribute('href', joinUrl('harlingen', 'hero'))
    expect(screen.getByTestId('hero-find-plan')).toHaveAttribute(
      'href',
      `#${screen.getByTestId('plan-picker').id}`
    )
    expect(
      within(document.getElementById('harlingen') as HTMLElement).getByText('From $39.99/mo')
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /harlingen training floor/i })).toHaveClass(
      'photo-floor'
    )
    expect(screen.getByRole('link', { name: /change location/i })).toHaveAttribute(
      'href',
      '/'
    )
    expect(screen.queryByText(/abc fitness/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /book a free tour/i })).not.toBeInTheDocument()
  })

  it('preserves Harlingen membership and hours content', () => {
    renderHarlingen()

    const pricing = within(document.getElementById('pricing') as HTMLElement)
    expect(pricing.getByText('Recurring')).toBeInTheDocument()
    expect(pricing.getByText('Week Pass')).toBeInTheDocument()
    expect(pricing.queryByText('Day Pass')).not.toBeInTheDocument()
    expect(pricing.queryByText('$17.99')).not.toBeInTheDocument()
    expect(pricing.getByText('Recommended')).toBeInTheDocument()

    expect(pricing.getByRole('link', { name: /get membership/i })).toHaveAttribute(
      'href',
      joinUrl('harlingen', '12_month_contract')
    )
    expect(pricing.getByRole('link', { name: /start membership/i })).toHaveAttribute(
      'href',
      joinUrl('harlingen', 'month_to_month')
    )
    expect(pricing.getAllByRole('link', { name: /join harlingen/i })).toHaveLength(3)

    expect(
      pricing.getAllByRole('link', { name: /join|membership/i }).every((link) =>
        (link.getAttribute('href') || '').includes('club=32265')
      )
    ).toBe(true)

    expect(screen.getAllByText('Mon – Fri').length).toBeGreaterThan(0)
    expect(
      within(document.getElementById('hours') as HTMLElement).getByText(
        LOCATIONS.harlingen.address
      )
    ).toBeInTheDocument()
  })

  it('keeps footer and switcher Harlingen-specific', () => {
    renderHarlingen()

    expect(screen.getByRole('contentinfo')).toHaveTextContent(/Paradise Gym\s*Harlingen/i)
    expect(screen.queryByText(LOCATIONS.mcallen.address)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /switch to mcallen/i })).toHaveAttribute(
      'href',
      '/mcallen'
    )

    expect(
      within(document.getElementById('pricing') as HTMLElement).getByRole('link', {
        name: /get membership/i,
      })
    ).toHaveAttribute('href', joinUrl('harlingen', '12_month_contract'))
  })
})
