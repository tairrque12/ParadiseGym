'use client'

import Image from 'next/image'
import { SECTION_IDS } from '@/lib/sections'
import { SectionReveal } from '@/components/motion'
import type { LocationId } from '@/lib/locations'
import { cn } from '@/lib/utils'

type Amenity = {
  index: string
  title: string
  description: string
  image: { src: string; alt: string }
}

const HARLINGEN_AMENITIES: readonly Amenity[] = [
  {
    index: '01 / RECOVERY',
    title: 'Showers',
    description:
      'Private showers right off the floor so you can train early and step straight into your day.',
    image: {
      src: '/images/showers.png',
      alt: 'Paradise Gym Harlingen showers',
    },
  },
  {
    index: '02 / THERMAL',
    title: 'Infrared Saunas',
    description:
      'Quiet post-session infrared recovery included with every Harlingen membership.',
    image: {
      src: '/images/sauna.png',
      alt: 'Paradise Gym Harlingen infrared saunas',
    },
  },
  {
    index: '03 / CRAFT',
    title: 'Posing Room',
    description:
      'Dedicated lighting and mirrors alongside 7,500 sq ft of custom-built equipment.',
    image: {
      src: '/images/gallery/dumbbell-rack.png',
      alt: 'Paradise Gym Harlingen posing room and equipment',
    },
  },
]

const MCALLEN_AMENITIES: readonly Amenity[] = [
  {
    index: '01 / THERMAL',
    title: 'Infrared Saunas',
    description:
      'Quiet post-session infrared recovery included with every McAllen membership.',
    image: {
      src: '/images/sauna.png',
      alt: 'Paradise Gym McAllen infrared saunas',
    },
  },
  {
    index: '02 / CRAFT',
    title: 'Posing Room & 20,000 Sq Ft Floor',
    description:
      'Dedicated posing lighting alongside our expansive 20,000 sq ft custom equipment floor.',
    image: {
      src: '/images/gallery/training-floor.png',
      alt: 'Paradise Gym McAllen posing room and 20,000 sq ft floor',
    },
  },
]

export function Amenities({
  includeShowers = true,
  locationId,
}: {
  includeShowers?: boolean
  locationId?: LocationId
}) {
  const clubId: LocationId =
    locationId ?? (includeShowers ? 'harlingen' : 'mcallen')
  const amenities = clubId === 'mcallen' ? MCALLEN_AMENITIES : HARLINGEN_AMENITIES
  const cols = amenities.length === 2 ? 2 : 3

  return (
    <section
      id={SECTION_IDS.amenities}
      className="relative scroll-mt-24 border-b border-[rgba(247,245,240,0.08)] bg-[#131316] py-[72px] text-alabaster lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-[22px] lg:px-14">
        <SectionReveal>
          <div className="mb-11 flex max-w-[680px] flex-col gap-3.5 lg:mb-16">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-champagne">
              Member Perks · {clubId === 'mcallen' ? 'McAllen' : 'Harlingen'}
            </p>
            <h2 className="font-heading text-[40px] font-light leading-[1.06] tracking-[-0.015em] lg:text-[62px]">
              Included with every membership
            </h2>
            <p className="max-w-[520px] text-[15px] text-champagne-stone">
              {clubId === 'mcallen'
                ? 'Infrared sauna and a posing room. No add-ons.'
                : 'Showers, infrared sauna, and a posing room. No add-ons.'}
            </p>
          </div>
        </SectionReveal>

        <div
          className={cn(
            'grid grid-cols-1 gap-10',
            cols === 3
              ? 'min-[900px]:grid-cols-3 min-[900px]:gap-9'
              : 'min-[900px]:grid-cols-2 min-[900px]:gap-12'
          )}
        >
          {amenities.map((amenity) => (
            <article key={amenity.title} className="flex flex-col">
              <div
                className={cn(
                  'mb-5 overflow-hidden bg-[#0B0B0C] outline outline-1 outline-offset-[-1px] outline-[rgba(247,245,240,0.08)]',
                  cols === 2 ? 'aspect-[4/3]' : 'aspect-[3/4]'
                )}
              >
                {/* Always 100% visible — no clip-path reveal on mobile / reduced motion */}
                <Image
                  src={amenity.image.src}
                  alt={amenity.image.alt}
                  width={900}
                  height={1200}
                  className="photo-luxury h-full w-full object-cover"
                  sizes={
                    cols === 2
                      ? '(max-width: 900px) 100vw, 50vw'
                      : '(max-width: 900px) 100vw, 33vw'
                  }
                />
              </div>
              <span className="mb-3 border-b border-[rgba(247,245,240,0.08)] pb-2.5 text-[11px] font-medium tracking-[0.2em] text-champagne">
                {amenity.index}
              </span>
              <h3 className="mb-2 font-heading text-[30px] font-normal leading-[1.15] text-alabaster">
                {amenity.title}
              </h3>
              <p className="text-sm text-champagne-stone">{amenity.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
