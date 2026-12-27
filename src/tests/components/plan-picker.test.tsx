import '@/tests/mocks/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { track } from '@vercel/analytics'
import { PlanPicker } from '@/components/plan-picker'
import { CHECKOUT_PLAN_IDS } from '@/lib/checkout-plans'
import { joinUrl } from '@/lib/locations'
import { getMembershipOption } from '@/lib/membership-options'

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }))

const PATHS = [
  { answers: ['A week'], plan: 'Week Pass', slug: 'week_pass', stay: 'week', pay: 'none' },
  { answers: ['A month'], plan: 'One Month', slug: 'one_month', stay: 'month', pay: 'none' },
  {
    answers: ['Longer', /lowest price/],
    plan: '12 Month Contract',
    slug: '12_month_contract',
    stay: 'longer',
    pay: 'commit',
  },
  {
    answers: ['Longer', /no commitment/],
    plan: 'Month to Month',
    slug: 'month_to_month',
    stay: 'longer',
    pay: 'flexible',
  },
  {
    answers: ['Longer', /whole year/],
    plan: '1 Year Paid in Full',
    slug: '1_year_paid_in_full',
    stay: 'longer',
    pay: 'upfront',
  },
]

describe('PlanPicker', () => {
  beforeEach(() => vi.mocked(track).mockClear())

  it.each(PATHS)('leads to $plan with the right club link', async ({ answers, plan, slug, stay, pay }) => {
    const user = userEvent.setup()
    render(<PlanPicker locationId="mcallen" />)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()

    for (const name of answers) await user.click(screen.getByRole('radio', { name }))

    expect(screen.getByText(plan)).toBeInTheDocument()
    expect(screen.queryByText(/there to finish/)).not.toBeInTheDocument()
    const link = screen.getByRole('link', { name: `Join Online — ${plan}` })
    expect(link).toHaveAttribute(
      'href',
      `${joinUrl('mcallen', `picker-${slug}`)}&planId=${CHECKOUT_PLAN_IDS.mcallen[slug]}`
    )
    expect(link.getAttribute('href')).toContain('club=32367')
    expect(track).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith('plan_picker_result', {
      plan,
      location: 'mcallen',
      stay,
      pay,
      source: 'picker',
    })
  })

  it.each(PATHS)(
    'falls back to the plan list for $plan without a plan id',
    async ({ answers, plan, slug }) => {
      const ids = CHECKOUT_PLAN_IDS.harlingen
      const saved = ids[slug]
      ids[slug] = null
      try {
        const user = userEvent.setup()
        render(<PlanPicker locationId="harlingen" />)
        for (const name of answers) await user.click(screen.getByRole('radio', { name }))

        expect(screen.getByRole('link', { name: `Join Online — ${plan}` })).toHaveAttribute(
          'href',
          joinUrl('harlingen', `picker-${slug}`)
        )
        const { checkoutName } = getMembershipOption(slug)!
        expect(
          screen.getByText(new RegExp(`Choose “${checkoutName}” there to finish`))
        ).toBeInTheDocument()
      } finally {
        ids[slug] = saved
      }
    }
  )

  it('records a picker join as plan_click with source picker', async () => {
    const user = userEvent.setup()
    render(<PlanPicker locationId="harlingen" />)

    await user.click(screen.getByRole('radio', { name: 'A week' }))
    await user.click(screen.getByRole('link', { name: 'Join Online — Week Pass' }))

    expect(track).toHaveBeenCalledWith('plan_click', {
      plan: 'Week Pass',
      location: 'harlingen',
      source: 'picker',
    })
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
