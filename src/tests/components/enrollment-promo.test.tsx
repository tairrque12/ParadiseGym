import '@/tests/mocks/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { Providers } from '@/components/providers'
import { ChooseLocation } from '@/components/sections/ChooseLocation'
import { Pricing } from '@/components/sections/Pricing'
import { promoDaysLeft } from '@/lib/promo'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

function renderAt(iso: string) {
  vi.setSystemTime(new Date(iso))
  return render(
    <Providers promoDaysLeft={promoDaysLeft()}>
      <ChooseLocation />
      <Pricing locationId="mcallen" />
    </Providers>
  )
}

describe('no enrollment fee offer', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  it('counts down in Central time and ends after December 31', () => {
    expect(promoDaysLeft(new Date('2026-12-23T12:00:00-06:00'))).toBe(8)
    expect(promoDaysLeft(new Date('2026-12-31T23:59:00-06:00'))).toBe(0)
    expect(promoDaysLeft(new Date('2027-01-01T00:00:00-06:00'))).toBeNull()
  })

  it('shows the offer on the landing page and in the plan terms', () => {
    renderAt('2026-12-23T12:00:00-06:00')
    expect(screen.getByTestId('enrollment-promo')).toHaveTextContent('8 days left')
    expect(screen.getAllByText('$0 enrollment through December 31')).toHaveLength(2)
    expect(screen.getAllByText('$30 enrollment fee')[0].tagName).toBe('S')
  })

  it('takes itself down at midnight, even in an open tab', () => {
    renderAt('2026-12-31T23:59:30-06:00')
    expect(screen.getByTestId('enrollment-promo')).toHaveTextContent('Last day')

    act(() => void vi.advanceTimersByTime(60_000))
    expect(screen.queryByTestId('enrollment-promo')).not.toBeInTheDocument()
    expect(screen.queryByText(/\$0 enrollment/)).not.toBeInTheDocument()
    expect(screen.getAllByText(/\$30 enrollment fee, plus/)).toHaveLength(2)
  })
})
