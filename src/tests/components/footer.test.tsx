import '@/tests/mocks/react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Footer } from '@/components/sections/Footer'
import { CONTACT } from '@/lib/contact'
import { LOCATIONS } from '@/lib/locations'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

describe('Footer', () => {
  it('shows phone and business address without a public email', () => {
    render(<Footer />)

    expect(screen.getByText(/Paradise Gym Harlingen/i)).toBeInTheDocument()
    expect(screen.getByText(new RegExp(LOCATIONS.harlingen.address))).toBeInTheDocument()
    const phone = screen.getByRole('link', { name: CONTACT.phone })
    expect(phone).toHaveAttribute('href', CONTACT.phoneHref)

    expect(screen.queryByRole('link', { name: /@/ })).not.toBeInTheDocument()
    expect(screen.queryByText(/gmail\.com/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/mailto:/i)).not.toBeInTheDocument()

    const privacy = screen.getByRole('link', { name: /^privacy$/i })
    expect(privacy).toHaveAttribute('href', '/privacy')
  })

  it('uses the McAllen address and phone when that location is selected', () => {
    render(<Footer location={LOCATIONS.mcallen} />)

    expect(screen.getByText(/Paradise Gym McAllen/i)).toBeInTheDocument()
    expect(screen.getByText(new RegExp(LOCATIONS.mcallen.address))).toBeInTheDocument()
    expect(
      screen.queryByText(new RegExp(LOCATIONS.harlingen.address))
    ).not.toBeInTheDocument()
    const phone = screen.getByRole('link', { name: LOCATIONS.mcallen.phone })
    expect(phone).toHaveAttribute('href', LOCATIONS.mcallen.phoneHref)
    expect(screen.queryByRole('link', { name: CONTACT.phone })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /switch to harlingen/i })).toHaveAttribute(
      'href',
      '/harlingen'
    )
    expect(screen.queryByText(/gmail\.com/i)).not.toBeInTheDocument()
  })
})
