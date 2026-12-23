'use client'

import { useState, type KeyboardEvent } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { GALLERY_IMAGES, GALLERY_IMAGE_SIZES } from '@/lib/gallery'
import { cn } from '@/lib/utils'

const COUNT = GALLERY_IMAGES.length

export function Gallery() {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const current = GALLERY_IMAGES[index]

  const step = (by: number) => setIndex((value) => (value + by + COUNT) % COUNT)

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowRight') step(1)
    if (event.key === 'ArrowLeft') step(-1)
  }

  return (
    <section
      data-testid="gallery-section"
      className="bg-night pb-16 pt-[calc(var(--header-height,4rem)+2.5rem)] text-white lg:pb-28 lg:pt-[calc(var(--header-height,4rem)+4rem)]"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-8 lg:px-10">
        <h1 id="gallery-heading" className="sign text-[clamp(4.5rem,17vw,15rem)]">
          The gym
        </h1>
        <p className="mb-8 mt-5 max-w-[52ch] text-lg text-steel lg:mb-12">
          7,500 sq ft of custom-built equipment in Harlingen, and a floor built for
          lifters who show up to work.
        </p>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
          {GALLERY_IMAGES.map((image, i) => (
            <button
              key={image.src}
              type="button"
              aria-label={`View larger: ${image.alt}`}
              onClick={() => {
                setIndex(i)
                setOpen(true)
              }}
              className={cn(
                'relative aspect-[4/5] overflow-hidden rounded-[6px] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-led',
                i < 2 ? 'col-span-2 md:col-span-3' : 'md:col-span-2',
                i === COUNT - 1 && 'max-md:col-span-2'
              )}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority={'priority' in image && image.priority}
                sizes={i < 2 ? '(min-width: 768px) 50vw, 100vw' : GALLERY_IMAGE_SIZES}
                className="photo-floor object-cover object-bottom transition-transform duration-500 ease-out hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
              />
            </button>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          onKeyDown={onKeyDown}
          className="flex h-[100dvh] max-w-none flex-col gap-0 bg-night p-0 ring-0 sm:max-w-none sm:p-0"
        >
          <DialogTitle className="sr-only">Gym photos</DialogTitle>
          <div className="relative m-4 mt-16 min-h-0 flex-1">
            <Image
              key={current.src}
              src={current.src}
              alt={current.alt}
              fill
              sizes="100vw"
              className="photo-floor object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-4 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => step(-1)}
              className="btn btn-line size-[52px] shrink-0 !px-0"
            >
              <ChevronLeft aria-hidden className="size-6" />
            </button>
            <DialogDescription aria-live="polite" className="text-center text-base text-white">
              {current.alt} ({index + 1} of {COUNT})
            </DialogDescription>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => step(1)}
              className="btn btn-line size-[52px] shrink-0 !px-0"
            >
              <ChevronRight aria-hidden className="size-6" />
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
