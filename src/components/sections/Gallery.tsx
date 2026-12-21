'use client'

import Image from 'next/image'
import { GALLERY_IMAGES, GALLERY_IMAGE_SIZES } from '@/lib/gallery'
import { SectionReveal } from '@/components/motion'
import { cn } from '@/lib/utils'

function GalleryImage({
  src,
  alt,
  span,
  priority = false,
}: {
  src: string
  alt: string
  span: 'default' | 'wide' | 'tall'
  priority?: boolean
}) {
  return (
    <figure
      className={cn(
        'group relative overflow-hidden bg-[#0B0B0C] outline outline-1 outline-offset-[-1px] outline-[rgba(247,245,240,0.08)]',
        span === 'wide' && 'sm:col-span-2',
        span === 'tall' && 'sm:row-span-2'
      )}
    >
      <div
        className={cn(
          'relative w-full',
          span === 'tall'
            ? 'aspect-[3/4] sm:h-full sm:min-h-[28rem] sm:aspect-auto'
            : 'aspect-[4/3]'
        )}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          className="photo-luxury object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          sizes={GALLERY_IMAGE_SIZES}
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/55 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100"
        />
      </div>
    </figure>
  )
}

export function Gallery() {
  return (
    <section
      data-testid="gallery-section"
      className="relative scroll-mt-[var(--header-height,4rem)] overflow-hidden border-b border-[rgba(247,245,240,0.08)] bg-[#131316] pb-16 text-alabaster pt-[calc(var(--header-height,4rem)+1.5rem)] sm:pb-20 lg:pb-28 lg:pt-[calc(var(--header-height,4rem)+2rem)]"
    >
      <div className="mx-auto max-w-[1320px] px-[22px] lg:px-14">
        <SectionReveal className="mb-12 max-w-[680px] lg:mb-16">
          <p className="mb-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-champagne">
            Inside Paradise
          </p>
          <h1
            id="gallery-heading"
            className="font-heading text-[40px] font-light leading-[1.06] tracking-[-0.015em] text-alabaster lg:text-[62px]"
          >
            The gym
          </h1>
          <p className="mt-4 max-w-[520px] text-[15px] leading-relaxed text-champagne-stone">
            7,500 sq ft of custom-built equipment and a floor built for lifters
            who show up to work.
          </p>
        </SectionReveal>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {GALLERY_IMAGES.map((image) => (
            <div key={image.src}>
              <GalleryImage
                src={image.src}
                alt={image.alt}
                span={image.span}
                priority={'priority' in image && image.priority}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
