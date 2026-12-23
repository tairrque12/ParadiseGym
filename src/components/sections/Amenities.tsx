import Image from 'next/image'
import { Mark } from '@/components/Mark'
import type { LocationId } from '@/lib/locations'
import { SECTION_IDS } from '@/lib/sections'
import { cn } from '@/lib/utils'

type Amenity = {
  title: string
  description: string
  /** Column width on the 12-column desktop grid */
  span: string
  image?: { src: string; alt: string; position?: string }
}

const HARLINGEN_AMENITIES: readonly Amenity[] = [
  {
    title: 'Showers',
    description: 'Private showers right off the floor. Train early, then start your day.',
    span: 'md:col-span-4',
    image: { src: '/images/showers.png', alt: 'Shower room lit green at Paradise Gym Harlingen' },
  },
  {
    title: 'Infrared saunas',
    description: 'Post-session infrared heat, included with every Harlingen membership.',
    span: 'md:col-span-5',
    image: { src: '/images/sauna.png', alt: 'Two infrared saunas upstairs at Paradise Gym' },
  },
  {
    title: 'Posing room',
    description: 'Dedicated lighting and mirrors to check your physique and practice your set.',
    span: 'md:col-span-3',
  },
]

const MCALLEN_AMENITIES: readonly Amenity[] = [
  {
    title: 'Infrared saunas',
    description: 'Post-session infrared heat, included with every McAllen membership.',
    span: 'md:col-span-5',
    image: { src: '/images/sauna.png', alt: 'Two infrared saunas at Paradise Gym' },
  },
  {
    title: 'Posing room and 20,000 sq ft floor',
    description: 'Dedicated posing lights beside a full floor of custom equipment.',
    span: 'md:col-span-7',
    image: {
      src: '/images/gallery/gym-overview.png',
      alt: 'Rows of plate-loaded machines with green benches at Paradise Gym',
      position: 'object-[center_75%]',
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
  const clubId: LocationId = locationId ?? (includeShowers ? 'harlingen' : 'mcallen')
  const amenities = clubId === 'mcallen' ? MCALLEN_AMENITIES : HARLINGEN_AMENITIES

  return (
    <section
      id={SECTION_IDS.amenities}
      className="bg-night pb-5 pt-16 text-white lg:pb-10 lg:pt-28"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-8 lg:px-10">
        <h2 className="sign max-w-[14ch] text-[clamp(2.75rem,6.6vw,6rem)]">
          Included with every membership
        </h2>
        <p className="mb-8 mt-5 text-lg text-steel lg:mb-12">
          {clubId === 'mcallen'
            ? 'Infrared sauna and a posing room. No add-ons.'
            : 'Showers, infrared sauna, and a posing room. No add-ons.'}
        </p>

        <div className="grid gap-3 md:grid-cols-12">
          {amenities.map((amenity) => (
            <article
              key={amenity.title}
              className={cn(
                'relative isolate flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[6px] bg-vinyl p-6 md:min-h-[600px] lg:p-8',
                !amenity.image && 'max-md:min-h-[300px]',
                amenity.span
              )}
            >
              {amenity.image ? (
                <>
                  <Image
                    src={amenity.image.src}
                    alt={amenity.image.alt}
                    fill
                    sizes="(min-width: 768px) 58vw, 100vw"
                    className={cn('photo-floor -z-10 object-cover', amenity.image.position)}
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_45%,rgba(11,11,12,0.92)_90%)]"
                  />
                </>
              ) : (
                <Mark className="absolute -right-16 -top-10 -z-10 h-[380px] text-vinyl-deep md:-right-24 md:h-[480px]" />
              )}
              <h3 className="sign mb-3 text-[clamp(2rem,3vw,2.75rem)] !leading-[0.95]">
                {amenity.title}
              </h3>
              <p className="max-w-[36ch] text-base">{amenity.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
