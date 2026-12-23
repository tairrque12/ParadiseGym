import '@/tests/mocks/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { track } from '@vercel/analytics'
import { PlanPicker } from '@/components/plan-picker'
import { joinUrl } from '@/lib/locations'

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }))

const PATHS = [
  { answers: ['A week'], plan: 'Week Pass', slug: 'week_pass' },
  { answers: ['A month'], plan: 'One Month', slug: 'one_month' },
  { answers: ['Longer', /lowest price/], plan: '12 Month Contract', slug: '12_month_contract' },
  { answers: ['Longer', /no commitment/], plan: 'Month to Month', slug: 'month_to_month' },
  { answers: ['Longer', /whole year/], plan: '1 Year Paid in Full', slug: '1_year_paid_in_full' },
]

describe('PlanPicker', () => {
  beforeEach(() => vi.mocked(track).mockClear())

  it.each(PATHS)('leads to $plan with the right club link', async ({ answers, plan, slug }) => {
    const user = userEvent.setup()
    render(<PlanPicker locationId="mcallen" />)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()

    for (const name of answers) await user.click(screen.getByRole('radio', { name }))

    expect(screen.getByText(plan)).toBeInTheDocument()
    const link = screen.getByRole('link', { name: 'Join McAllen' })
    expect(link).toHaveAttribute('href', joinUrl('mcallen', `picker-${slug}`))
    expect(link.getAttribute('href')).toContain('club=32367')
    expect(track).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith('plan_picker_result', { plan, location: 'mcallen' })
  })

  it('clears the second question when the visitor changes to a short stay', async () => {
    const user = userEvent.setup()
    render(<PlanPicker locationId="harlingen" />)

    await user.click(screen.getByRole('radio', { name: 'Longer' }))
    await user.click(screen.getByRole('radio', { name: /whole year/ }))
    await user.click(screen.getByRole('radio', { name: 'A week' }))
    expect(screen.getByText('Week Pass')).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Longer' }))
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
