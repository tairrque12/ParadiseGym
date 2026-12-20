import '@/tests/mocks/react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HoursLocation } from '@/components/sections/HoursLocation'
import { LOCATIONS } from '@/lib/locations'

describe('HoursLocation', () => {
  it('defaults to the Harlingen hours table and address', () => {
    render(<HoursLocation />)

    expect(screen.getByText('Mon – Fri')).toBeInTheDocument()
    expect(screen.getAllByText('5am – Midnight').length).toBeGreaterThan(0)
    expect(screen.getByText(LOCATIONS.harlingen.address)).toBeInTheDocument()
    expect(screen.queryByText(/hours coming soon/i)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /get directions/i })).toBeInTheDocument()
  })

  it('shows posted McAllen hours and address', () => {
    render(<HoursLocation location={LOCATIONS.mcallen} />)

    expect(screen.getByText('Mon – Fri')).toBeInTheDocument()
    expect(screen.getAllByText('5am – Midnight').length).toBeGreaterThan(0)
    expect(screen.getByText('Saturday')).toBeInTheDocument()
    expect(screen.getByText('8am – 8pm')).toBeInTheDocument()
    expect(screen.getByText('Sunday')).toBeInTheDocument()
    expect(screen.getByText('9am – 5pm')).toBeInTheDocument()
    expect(screen.queryByText(/hours coming soon/i)).not.toBeInTheDocument()
    expect(screen.getByText(LOCATIONS.mcallen.address)).toBeInTheDocument()
    expect(screen.getByText(/Call the McAllen front desk/i)).toBeInTheDocument()
    expect(screen.queryByText(LOCATIONS.harlingen.address)).not.toBeInTheDocument()
  })
})
