import '@/tests/mocks/react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Gallery } from '@/components/sections/Gallery'
import { Providers } from '@/components/providers'
import { GALLERY_IMAGES } from '@/lib/gallery'

vi.mock('next/navigation', () => ({ usePathname: () => '/gallery' }))

describe('Gallery', () => {
  it('renders the gallery section with Option A Obsidian polish', () => {
    render(
      <Providers>
        <Gallery />
      </Providers>
    )

    expect(
      screen.queryByRole('button', { name: /book a free tour/i })
    ).not.toBeInTheDocument()

    const section = screen.getByTestId('gallery-section')
    expect(section.className).toContain('bg-[#131316]')
    expect(section.className).toMatch(/pt-\[calc\(var\(--header-height/)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const heading = screen.getByRole('heading', { level: 1, name: /the gym/i })
    expect(heading).toHaveAttribute('id', 'gallery-heading')
    expect(heading.className).toContain('font-heading')

    expect(screen.getByText(/inside paradise/i)).toBeInTheDocument()
    expect(screen.queryByText(/grand opening/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/nov\s*28/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/ABC Fitness/i)).not.toBeInTheDocument()
    expect(screen.queryByText('$17.99')).not.toBeInTheDocument()

    for (const image of GALLERY_IMAGES) {
      const photo = screen.getByRole('img', { name: image.alt })
      expect(photo).toBeInTheDocument()
      expect(photo.className).toContain('photo-luxury')
    }
  })

  it('loads the dumbbell rack immediately and lazy-loads the other photos', () => {
    render(
      <Providers>
        <Gallery />
      </Providers>
    )

    for (const image of GALLERY_IMAGES) {
      const photo = screen.getByRole('img', { name: image.alt })
      if ('priority' in image && image.priority) {
        expect(photo).toHaveAttribute('fetchpriority', 'high')
        expect(photo).not.toHaveAttribute('loading', 'lazy')
      } else {
        expect(photo).toHaveAttribute('loading', 'lazy')
        expect(photo).not.toHaveAttribute('fetchpriority')
      }
    }
  })
})
