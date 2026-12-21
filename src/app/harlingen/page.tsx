import { JsonLd } from '@/components/json-ld'
import { Navbar } from '@/components/sections/Navbar'
import { ClubHero } from '@/components/sections/ClubHero'
import { Amenities } from '@/components/sections/Amenities'
import { Pricing } from '@/components/sections/Pricing'
import { HoursLocation } from '@/components/sections/HoursLocation'
import { ClubRequestActions } from '@/components/club-request-actions'
import { Footer } from '@/components/sections/Footer'
import { LOCATIONS } from '@/lib/locations'
import { harlingenMetadata, healthClubJsonLd } from '@/lib/seo'

export const metadata = harlingenMetadata

export default function HarlingenPage() {
  const harlingen = LOCATIONS.harlingen

  return (
    <>
      <JsonLd data={healthClubJsonLd(harlingen)} />
      <Navbar />
      <main className="bg-obsidian text-alabaster">
        <ClubHero locationId="harlingen" />
        <Amenities locationId="harlingen" />
        <Pricing locationId="harlingen" />
        <HoursLocation location={harlingen} />
        <ClubRequestActions locationId="harlingen" />
      </main>
      <Footer location={harlingen} />
    </>
  )
}
