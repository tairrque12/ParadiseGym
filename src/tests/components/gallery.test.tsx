import '@/tests/mocks/react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Gallery } from '@/components/sections/Gallery'
import { Providers } from '@/components/providers'
import { GALLERY_IMAGES } from '@/lib/gallery'

vi.mock('next/navigation', () => ({ usePathname: () => '/gallery' }))

describe('Gallery', () => {
  it('renders the gallery section with every photo', () => {
    render(
      <Providers>
        <Gallery />
      </Providers>
    )

    expect(
      screen.queryByRole('button', { name: /book a free tour/i })
    ).not.toBeInTheDocument()

    const section = screen.getByTestId('gallery-section')
    expect(section.className).toContain('bg-night')
    expect(section.className).toMatch(/pt-\[calc\(var\(--header-height/)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const heading = screen.getByRole('heading', { level: 1, name: /the gym/i })
    expect(heading).toHaveAttribute('id', 'gallery-heading')
    expect(heading.className).toContain('sign')

    expect(screen.queryByText(/grand opening/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/nov\s*28/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/ABC Fitness/i)).not.toBeInTheDocument()
    expect(screen.queryByText('$17.99')).not.toBeInTheDocument()

    for (const image of GALLERY_IMAGES) {
      const photo = screen.getByRole('img', { name: image.alt })
      expect(photo).toBeInTheDocument()
      expect(photo.className).toContain('photo-floor')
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

  it('opens a photo full screen and steps through with buttons and arrow keys', async () => {
    const user = userEvent.setup()
    render(<Gallery />)

    await user.click(
      screen.getByRole('button', { name: `View larger: ${GALLERY_IMAGES[0].alt}` })
    )
    const dialog = within(screen.getByRole('dialog'))
    expect(dialog.getByRole('img', { name: GALLERY_IMAGES[0].alt })).toBeInTheDocument()

    await user.click(dialog.getByRole('button', { name: 'Next photo' }))
    expect(dialog.getByRole('img', { name: GALLERY_IMAGES[1].alt })).toBeInTheDocument()

    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(
      dialog.getByRole('img', { name: GALLERY_IMAGES[GALLERY_IMAGES.length - 1].alt })
    ).toBeInTheDocument()
  })
})
