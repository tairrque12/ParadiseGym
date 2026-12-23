import Link from 'next/link'
import { Mark } from '@/components/Mark'
import { TrackedLocationLink } from '@/components/tracked-location-link'
import { TrackedPhoneLink } from '@/components/tracked-phone-link'
import { TrackedSocialLink } from '@/components/tracked-social-link'
import { CONTACT } from '@/lib/contact'
import { LOCATION_LIST, LOCATIONS, type GymLocation } from '@/lib/locations'
import { GALLERY_PATH } from '@/lib/sections'
import { cn } from '@/lib/utils'

const linkClass =
  'inline-flex min-h-11 min-w-11 items-center text-base text-steel underline-offset-4 hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-led'

export function Footer({
  location = LOCATIONS.harlingen,
  allLocations = false,
}: {
  location?: GymLocation
  /** The chooser belongs to neither gym, so it lists both. */
  allLocations?: boolean
}) {
  const listed = allLocations ? LOCATION_LIST : [location]
  const other = location.id === 'mcallen' ? LOCATIONS.harlingen : LOCATIONS.mcallen

  return (
    <footer className={cn('bg-night pt-12 text-white', allLocations ? 'pb-12' : 'pb-12 max-lg:pb-28')}>
      <div className="mx-auto flex max-w-[1500px] flex-col gap-10 px-5 md:flex-row md:justify-between md:px-8 lg:px-10">
        <div className="flex gap-6">
          <Mark className="h-20 w-auto shrink-0 text-vinyl" />
          <div className="flex flex-wrap gap-x-14 gap-y-6">
            {listed.map((club) => (
              <div key={club.id}>
                <p className="text-lg font-bold">Paradise Gym {club.name}</p>
                <p className="mt-1 max-w-[30ch] text-balance text-base text-steel">{club.address}</p>
                <TrackedPhoneLink
                  href={club.phoneHref}
                  location={club.id}
                  placement="footer"
                  className={linkClass}
                >
                  {club.phone}
                </TrackedPhoneLink>
              </div>
            ))}
          </div>
        </div>
        <nav
          aria-label="Footer"
          className="flex flex-wrap content-start gap-x-7 md:justify-end"
        >
          {allLocations ? null : (
            <TrackedLocationLink
              href={other.href}
              location={other.id}
              source="footer_switch"
              className={linkClass}
            >
              Switch to {other.name}
            </TrackedLocationLink>
          )}
          <Link href={GALLERY_PATH} className={linkClass}>
            Gallery
          </Link>
          <TrackedSocialLink
            href={CONTACT.instagram}
            network="instagram"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Instagram
          </TrackedSocialLink>
          <TrackedSocialLink
            href={CONTACT.tiktok}
            network="tiktok"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            TikTok
          </TrackedSocialLink>
          <Link href="/privacy" className={linkClass}>
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  )
}
