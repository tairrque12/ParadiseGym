import Image from 'next/image'
import Link from 'next/link'
import { MapAddressLink } from '@/components/map-address-link'
import { LOCATIONS } from '@/lib/locations'
import { SECTION_IDS } from '@/lib/sections'

export function ChooseLocation() {
  return (
    <section
      id="locations"
      aria-labelledby="choose-location-heading"
      className="mx-auto max-w-7xl px-5 pb-10 pt-[calc(var(--header-height,3.75rem)+1.75rem)] sm:px-8 sm:pb-16 md:pt-[calc(var(--header-height,4.5rem)+3.5rem)] lg:px-10"
    >
      <h1 id="choose-location-heading" className="max-w-[14ch] text-[clamp(2.6rem,8vw,6rem)] font-bold uppercase leading-[0.94] tracking-[-0.06em]">
        Choose your Paradise Gym
      </h1>
      <p className="mt-4 text-base text-text-2">Pick your location to see membership options.</p>
      <div className="mt-6 grid gap-3 md:mt-8 md:grid-cols-2 md:gap-4">
        {[LOCATIONS.mcallen, LOCATIONS.harlingen].map((location) => (
          <article
            key={location.id}
            aria-labelledby={`${location.id}-location-card`}
            className="relative isolate flex min-h-48 flex-col items-start justify-end overflow-hidden border border-white/15 bg-obsidian p-4 md:min-h-80 md:p-6"
          >
            {location.id === 'harlingen' ? (
              <>
                <Image
                  src="/images/hero-gym-floor.png"
                  alt=""
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="photo-luxury -z-20 object-cover object-center"
                />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-obsidian via-obsidian/85 to-obsidian/30" />
              </>
            ) : (
              <div className="absolute inset-0 -z-10 bg-[repeating-linear-gradient(130deg,transparent_0_35px,#C4A46B14_36px_37px,transparent_38px_68px)] [mask-image:linear-gradient(to_left,black,transparent)]" />
            )}
            {location.id === 'mcallen' && (
              <p className="mb-2 flex items-center gap-2 text-sm text-white">
                <span className="size-1.5 rounded-full bg-champagne" aria-hidden />
                Now open
              </p>
            )}
            <h2 id={`${location.id}-location-card`} className="text-[clamp(2.25rem,6vw,4.5rem)] font-bold uppercase leading-none tracking-[-0.055em]">
              {location.name}
            </h2>
            <p className="mt-2 text-sm text-white/80">
              {location.sqft.toLocaleString('en-US')} sq ft
              {location.id === 'harlingen' ? ' · 70+ custom machines' : ' of custom-built training'}
            </p>
            <MapAddressLink address={location.address} />
            <Link
              href={`${location.href}#${SECTION_IDS.pricing}`}
              className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-sm bg-alabaster px-3 py-2 text-center text-sm font-medium uppercase tracking-[0.12em] text-jet hover:bg-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              View {location.name} memberships
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}
