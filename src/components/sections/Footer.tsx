import Link from 'next/link'
import { TrackedPhoneLink } from '@/components/tracked-phone-link'
import { CONTACT } from '@/lib/contact'
import {
  HARLINGEN_PATH,
  LOCATIONS,
  MCALLEN_PATH,
  type GymLocation,
} from '@/lib/locations'
import { GALLERY_PATH } from '@/lib/sections'

export function Footer({
  location = LOCATIONS.harlingen,
}: {
  location?: GymLocation
}) {
  const other =
    location.id === 'mcallen' ? LOCATIONS.harlingen : LOCATIONS.mcallen
  const switchHref = other.id === 'mcallen' ? MCALLEN_PATH : HARLINGEN_PATH

  return (
    <footer className="border-t border-[rgba(247,245,240,0.08)] bg-[#0B0B0C] py-12 text-alabaster max-lg:pb-24">
      <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-5 px-[22px] md:flex-row md:items-center lg:px-14">
        <div>
          <span className="inline-flex items-center text-[13px] font-medium uppercase tracking-[0.28em] text-alabaster lg:text-sm lg:tracking-[0.34em]">
            Paradise Gym {location.name}
          </span>
          <p className="mt-1.5 text-[13px] text-champagne-stone">
            {location.address} ·{' '}
            <TrackedPhoneLink
              href={location.phoneHref}
              location={location.id}
              placement="footer"
              className="inline-flex min-h-11 items-center text-champagne-stone hover:text-alabaster"
            >
              {location.phone}
            </TrackedPhoneLink>
          </p>
        </div>
        <nav
          aria-label="Footer"
          className="flex flex-wrap gap-x-7 gap-y-2"
        >
          <Link
            href={switchHref}
            className="inline-flex min-h-11 items-center text-xs uppercase tracking-[0.14em] text-champagne-stone hover:text-alabaster"
          >
            Switch to {other.name} →
          </Link>
          <Link
            href={GALLERY_PATH}
            className="inline-flex min-h-11 items-center text-xs uppercase tracking-[0.14em] text-champagne-stone hover:text-alabaster"
          >
            Gallery
          </Link>
          <Link
            href="/privacy"
            className="inline-flex min-h-11 items-center text-xs uppercase tracking-[0.14em] text-champagne-stone hover:text-alabaster"
          >
            Privacy
          </Link>
          <Link
            href={CONTACT.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-xs uppercase tracking-[0.14em] text-champagne-stone hover:text-alabaster"
          >
            Instagram
          </Link>
          <Link
            href={CONTACT.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-xs uppercase tracking-[0.14em] text-champagne-stone hover:text-alabaster"
          >
            TikTok
          </Link>
        </nav>
      </div>
    </footer>
  )
}
