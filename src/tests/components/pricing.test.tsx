import '@/tests/mocks/react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { Pricing } from '@/components/sections/Pricing'
import { Providers } from '@/components/providers'
import { joinUrl } from '@/lib/locations'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

describe('Pricing', () => {
  it('renders architectural membership cards without Day Pass', () => {
    render(
      <Providers>
        <Pricing />
      </Providers>
    )

    expect(screen.getByText('Recurring')).toBeInTheDocument()
    expect(screen.getByText('Single Payment')).toBeInTheDocument()
    expect(screen.getByText('12 Month Contract')).toBeInTheDocument()
    expect(screen.getByText('Recommended')).toBeInTheDocument()
    expect(screen.getByText('$39.99')).toBeInTheDocument()
    expect(screen.getAllByText(/\$30 enrollment fee/i).length).toBeGreaterThan(0)
    expect(screen.queryByText('Day Pass')).not.toBeInTheDocument()
    expect(
      screen.getAllByText('Plus $39.99 annual fee + tax, billed 90 days after you join')
    ).toHaveLength(2)
    expect(screen.getByText(/shortest pass is the \$49\.99 Week Pass/)).toBeInTheDocument()
    expect(screen.queryByText('$17.99')).not.toBeInTheDocument()
    expect(screen.getByText('Month to Month')).toBeInTheDocument()
    expect(screen.getByText('No Contract')).toBeInTheDocument()
    expect(screen.getByText('1 Year Paid in Full')).toBeInTheDocument()
    expect(screen.getByText('$499.99')).toBeInTheDocument()
    expect(screen.getByText('Week Pass')).toBeInTheDocument()
    expect(screen.getAllByText('$49.99').length).toBeGreaterThan(0)
    expect(screen.queryByText('6 Months Paid in Full')).not.toBeInTheDocument()
    expect(screen.getByText(/get membership$/i)).toBeInTheDocument()
    expect(screen.getAllByText(/start membership$/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/join harlingen/i).length).toBe(3)
    expect(
      screen.queryByRole('button', { name: /book a free tour/i })
    ).not.toBeInTheDocument()
    expect(screen.queryByText(/abc fitness/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/all-?club|both gyms/i)).not.toBeInTheDocument()
  })

  it('links every Harlingen membership option to the Harlingen club signup', () => {
    render(
      <Providers>
        <Pricing />
      </Providers>
    )

    const pricing = within(document.getElementById('pricing') as HTMLElement)
    const joinLinks = pricing.getAllByRole('link', { name: /join|membership/i })
    expect(joinLinks).toHaveLength(5)

    expect(
      pricing.getByRole('link', { name: /get membership$/i })
    ).toHaveAttribute('href', joinUrl('harlingen', '12_month_contract'))
    expect(
      pricing.getByRole('link', { name: /start membership$/i })
    ).toHaveAttribute('href', joinUrl('harlingen', 'month_to_month'))

    for (const slug of ['1_year_paid_in_full', 'one_month', 'week_pass'] as const) {
      expect(
        pricing
          .getAllByRole('link', { name: /join harlingen/i })
          .some((link) => link.getAttribute('href') === joinUrl('harlingen', slug))
      ).toBe(true)
    }

    for (const link of joinLinks) {
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      expect(link.getAttribute('href')).toContain('club=32265')
    }
  })

  it('does not advertise McAllen pre-sale options on the Harlingen page', () => {
    render(
      <Providers>
        <Pricing />
      </Providers>
    )

    expect(screen.queryByText(/pre-sale/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/grand opening/i)).not.toBeInTheDocument()
  })
})
