import '@/tests/mocks/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { Providers } from '@/components/providers'
import { ChooseLocation } from '@/components/sections/ChooseLocation'
import { Pricing } from '@/components/sections/Pricing'
import { BOOT_SCRIPT } from '@/lib/boot-script'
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
    expect(screen.getByTestId('enrollment-promo')).toHaveTextContent(
      'No enrollment fee through December 31'
    )
    expect(screen.getAllByText('$0 enrollment through December 31')).toHaveLength(2)
    expect(screen.getAllByText('$30 enrollment fee')[0].tagName).toBe('S')
  })

  it('marks every dated line so cached HTML can hide it', () => {
    renderAt('2026-12-23T12:00:00-06:00')
    for (const line of screen.getAllByText(/December 31/)) {
      expect(line.closest('[data-promo]')).not.toBeNull()
    }
  })

  it.each([
    ['2026-12-31T23:59:59-06:00', false],
    ['2027-01-01T00:00:00-06:00', true],
  ])('at %s the boot script hides cached offers: %s', (iso, over) => {
    vi.setSystemTime(new Date(iso))
    document.documentElement.removeAttribute('data-promo-over')
    new Function(BOOT_SCRIPT)()
    expect(document.documentElement.hasAttribute('data-promo-over')).toBe(over)
    expect(promoDaysLeft() === null).toBe(over)
    document.documentElement.removeAttribute('data-promo-over')
  })

  it('takes itself down at midnight, even in an open tab', () => {
    renderAt('2026-12-31T23:59:30-06:00')
    expect(screen.getByTestId('enrollment-promo')).toBeInTheDocument()

    act(() => void vi.advanceTimersByTime(60_000))
    expect(screen.queryByTestId('enrollment-promo')).not.toBeInTheDocument()
    expect(screen.queryByText(/\$0 enrollment/)).not.toBeInTheDocument()
    expect(screen.getAllByText('$30 enrollment fee')).toHaveLength(2)
    expect(document.querySelector('[data-promo], s')).toBeNull()
  })
})
