import '@/tests/mocks/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MobileActionBar } from '@/components/mobile-action-bar'
import { joinUrl } from '@/lib/locations'

const usePathname = vi.hoisted(() => vi.fn(() => '/mcallen'))

vi.mock('next/navigation', () => ({ usePathname }))

describe('MobileActionBar', () => {
  beforeEach(() => {
    usePathname.mockReturnValue('/mcallen')
  })

  it('renders a slim single-row membership bar for McAllen', () => {
    render(<MobileActionBar />)

    const bar = screen.getByTestId('mobile-action-bar')
    expect(bar).toHaveAttribute('aria-label', 'Quick membership bar')

    const join = screen.getByRole('link', { name: 'Join McAllen · From $39.99/mo' })
    expect(join).toHaveAttribute('href', joinUrl('mcallen', 'mobile_bar'))
    expect(join).toHaveClass('btn')
    expect(screen.queryByText(/abc fitness/i)).not.toBeInTheDocument()
  })

  it('does not render on the homepage chooser route', () => {
    usePathname.mockReturnValue('/')
    const { container } = render(<MobileActionBar />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders on the Harlingen club route', () => {
    usePathname.mockReturnValue('/harlingen')
    render(<MobileActionBar />)

    expect(screen.getByTestId('mobile-action-bar')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Join Harlingen · From $39.99/mo' })).toHaveAttribute(
      'href',
      joinUrl('harlingen', 'mobile_bar')
    )
  })

  it('offers both clubs on the gallery', () => {
    usePathname.mockReturnValue('/gallery')
    render(<MobileActionBar />)

    for (const [id, name] of [['harlingen', 'Join Harlingen'], ['mcallen', 'Join McAllen']] as const) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', joinUrl(id, 'mobile_bar'))
    }
  })
})
