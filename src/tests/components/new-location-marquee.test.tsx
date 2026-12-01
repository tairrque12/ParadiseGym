import '@/tests/mocks/react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LocationAnnouncement } from '@/components/LocationAnnouncement'

describe('LocationAnnouncement', () => {
  it('links to McAllen and says the location is now open', () => {
    render(<LocationAnnouncement />)

    const banner = screen.getByTestId('location-announcement')
    expect(banner).toHaveAttribute('href', '/mcallen')
    expect(banner).toHaveAccessibleName(/mcallen is now open/i)
    expect(banner).toHaveTextContent(/now open/i)
    expect(banner).toHaveTextContent(/view location/i)
    expect(banner).not.toHaveTextContent(/pre-?sale/i)
  })

  it('keeps the announcement as a single compact row', () => {
    render(<LocationAnnouncement />)

    expect(screen.getByTestId('location-announcement')).toHaveClass('h-9')
  })
})
