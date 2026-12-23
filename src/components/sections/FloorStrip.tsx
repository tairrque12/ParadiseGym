import Image from 'next/image'
import Link from 'next/link'
import { GALLERY_IMAGES } from '@/lib/gallery'
import { GALLERY_PATH } from '@/lib/sections'

const STRIP = [
  '/images/gallery/dumbbell-rack.png',
  '/images/gallery/gym-overview.png',
  '/images/gallery/cable-station.png',
].map((src) => GALLERY_IMAGES.find((image) => image.src === src)!)

/** Harlingen only: every floor photo we have was taken there. */
export function FloorStrip() {
  return (
    <section
      aria-labelledby="floor-heading"
      className="bg-vinyl py-16 text-white lg:py-24"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-8 lg:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6 lg:mb-12">
          <h2
            id="floor-heading"
            className="sign max-w-[16ch] text-[clamp(2.75rem,6.6vw,6rem)] text-night"
          >
            Built for lifters who show up to work
          </h2>
          <Link href={GALLERY_PATH} className="btn btn-ink max-sm:w-full">
            See every photo
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {STRIP.map((image, index) => (
            <div
              key={image.src}
              className={
                index === 0
                  ? 'relative aspect-[4/5] overflow-hidden rounded-[6px] max-md:col-span-2'
                  : 'relative aspect-[4/5] overflow-hidden rounded-[6px]'
              }
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="photo-floor object-cover object-bottom"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
