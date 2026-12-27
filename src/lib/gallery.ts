import type { LocationId } from '@/lib/locations'

export const GALLERY_IMAGE_SIZES =
  '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'

export type GalleryImage = {
  src: string
  alt: string
  /** The gym the photo was taken in. It appears under that gym on /gallery. */
  club: LocationId
  span: 'wide' | 'tall' | 'default'
  priority?: boolean
}

export const GALLERY_IMAGES: readonly GalleryImage[] = [
  {
    src: '/images/gallery/gym-floor.png',
    alt: 'Paradise Gym weight floor with custom equipment',
    club: 'harlingen',
    span: 'wide',
  },
  {
    src: '/images/gallery/dumbbell-rack.png',
    alt: 'Premier dumbbell rack along the mirror wall at Paradise Gym',
    club: 'harlingen',
    span: 'tall',
    priority: true,
  },
  {
    src: '/images/gallery/training-floor.png',
    alt: 'Strength machines and Welcome to Paradise banner on the training floor',
    club: 'harlingen',
    span: 'default',
  },
  {
    src: '/images/gallery/gym-overview.png',
    alt: 'Wide view of Paradise Gym showing the full weight room layout',
    club: 'harlingen',
    span: 'wide',
  },
  {
    src: '/images/gallery/cable-station.png',
    alt: 'Cable machines and free weights in the Paradise Gym training area',
    club: 'harlingen',
    span: 'default',
  },
]
