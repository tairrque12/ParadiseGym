'use client'

import { useState, type KeyboardEvent } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CityName } from '@/components/city-name'
import { Mark } from '@/components/Mark'
import { TrackedJoinLink } from '@/components/tracked-join-link'
import { TrackedLocationLink } from '@/components/tracked-location-link'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { GALLERY_IMAGES, GALLERY_IMAGE_SIZES, type GalleryImage } from '@/lib/gallery'
import { LOCATION_LIST, type GymLocation } from '@/lib/locations'
import { FROM_PRICE } from '@/lib/membership-options'
import { cn } from '@/lib/utils'

const COUNT = GALLERY_IMAGES.length

const AMENITIES = {
  harlingen: 'showers, infrared sauna and a posing room',
  mcallen: 'infrared sauna and a posing room',
} as const

const stepClass =
  'btn btn-line size-14 shrink-0 !px-0 active:bg-white active:text-night'

function ClubActions({ club }: { club: GymLocation }) {
  return (
    <div data-hero-cta="" className="flex flex-wrap gap-3 max-sm:w-full max-sm:[&>a]:flex-1">
      <TrackedLocationLink
        href={club.href}
        location={club.id}
        source="gallery"
        className="btn btn-line !px-4"
      >
        Explore {club.name}
      </TrackedLocationLink>
      <TrackedJoinLink
        location={club.id}
        source="gallery"
        className={cn('btn !px-4', club.id === 'mcallen' ? 'btn-ink' : 'btn-vinyl')}
      >
        Join {club.name}
      </TrackedJoinLink>
    </div>
  )
}

function PhotoGrid({
  images,
  onOpen,
}: {
  images: readonly GalleryImage[]
  onOpen: (image: GalleryImage) => void
}) {
  return (
    <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-6 lg:mt-10">
      {images.map((image, i) => (
        <button
          key={image.src}
          type="button"
          aria-label={`View larger: ${image.alt}`}
          onClick={() => onOpen(image)}
          className={cn(
            'relative aspect-[4/5] touch-manipulation overflow-hidden rounded-[6px] active:opacity-80 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-led',
            i < 2 ? 'col-span-2 md:col-span-3' : 'md:col-span-2',
            i === images.length - 1 && 'max-md:col-span-2'
          )}
        >
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority={image.priority}
            sizes={i < 2 ? '(min-width: 768px) 50vw, 100vw' : GALLERY_IMAGE_SIZES}
            className="photo-floor object-cover object-bottom transition-transform duration-500 ease-out hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
          />
        </button>
      ))}
    </div>
  )
}

export function Gallery() {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const current = GALLERY_IMAGES[index]

  const step = (by: number) => setIndex((value) => (value + by + COUNT) % COUNT)

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowRight') step(1)
    if (event.key === 'ArrowLeft') step(-1)
  }

  function openPhoto(image: GalleryImage) {
    setIndex(GALLERY_IMAGES.indexOf(image))
    setOpen(true)
  }

  return (
    <section
      data-testid="gallery-section"
      className="bg-night pt-[calc(var(--header-height,4rem)+2rem)] text-white lg:pt-[calc(var(--header-height,4rem)+4rem)]"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-8 lg:px-10">
        <h1 id="gallery-heading" className="sign text-[clamp(3rem,10vw,9rem)]">
          Inside Paradise Gym{' '}
          <span className="mt-[0.3em] block text-[0.5em] text-led">
            Harlingen &amp; <CityName id="mcallen" />, TX
          </span>
        </h1>
        <nav aria-label="Gallery locations" className="mt-6 flex gap-3">
          {LOCATION_LIST.map((club) => (
            <a key={club.id} href={`#${club.id}`} className="btn btn-line max-sm:flex-1">
              {club.name}
            </a>
          ))}
        </nav>
      </div>

      {LOCATION_LIST.map((club) => {
        const images = GALLERY_IMAGES.filter((image) => image.club === club.id)

        return (
          <section
            key={club.id}
            id={club.id}
            aria-labelledby={`${club.id}-gallery-heading`}
            className={cn(
              'relative isolate overflow-hidden py-12 lg:py-20',
              club.id === 'mcallen' && 'bg-vinyl'
            )}
          >
            {images.length === 0 ? (
              <Mark className="absolute -right-10 -top-10 -z-10 h-[460px] max-w-none text-vinyl-deep/60 lg:right-10" />
            ) : null}
            <div className="mx-auto max-w-[1500px] px-5 md:px-8 lg:px-10">
              <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
                <div>
                  <h2
                    id={`${club.id}-gallery-heading`}
                    className="sign text-[clamp(3rem,11vw,8rem)]"
                  >
                    <CityName id={club.id} />
                  </h2>
                  <p className="mt-4 max-w-[46ch] text-lg">
                    {club.sqft.toLocaleString('en-US')} sq ft of strength equipment, with{' '}
                    {AMENITIES[club.id]}. {FROM_PRICE} + tax.
                  </p>
                  {images.length === 0 ? (
                    <p className="mt-2 text-base">
                      We haven’t posted {club.name} photos here yet.
                    </p>
                  ) : null}
                </div>
                <ClubActions club={club} />
              </div>
              {images.length > 0 ? (
                <PhotoGrid images={images} onOpen={openPhoto} />
              ) : null}
            </div>
          </section>
        )
      })}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          onKeyDown={onKeyDown}
          className="flex h-[100dvh] max-w-none flex-col gap-0 bg-night p-0 ring-0 sm:max-w-none sm:p-0"
        >
          <DialogTitle className="sr-only">Gym photos</DialogTitle>
          <div className="relative m-4 mt-16 min-h-0 flex-1">
            {/* Every photo loads with the viewer, so a tap never waits on a blank frame. */}
            {GALLERY_IMAGES.map((image, i) => (
              <Image
                key={image.src}
                src={image.src}
                alt={i === index ? image.alt : ''}
                aria-hidden={i !== index}
                fill
                loading="eager"
                sizes="100vw"
                className={cn('photo-floor object-contain', i !== index && 'invisible')}
              />
            ))}
          </div>
          <div className="relative z-10 flex items-center justify-between gap-4 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => step(-1)}
              className={stepClass}
            >
              <ChevronLeft aria-hidden className="size-6" />
            </button>
            <DialogDescription
              aria-live="polite"
              className="text-center text-base text-white"
            >
              {current.alt} ({index + 1} of {COUNT})
            </DialogDescription>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => step(1)}
              className={stepClass}
            >
              <ChevronRight aria-hidden className="size-6" />
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
