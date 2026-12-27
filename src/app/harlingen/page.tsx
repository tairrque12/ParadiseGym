import { JsonLd } from '@/components/json-ld'
import { Navbar } from '@/components/sections/Navbar'
import { ClubHero } from '@/components/sections/ClubHero'
import { Amenities } from '@/components/sections/Amenities'
import { Pricing } from '@/components/sections/Pricing'
import { HoursLocation } from '@/components/sections/HoursLocation'
import { FloorStrip } from '@/components/sections/FloorStrip'
import { Reviews } from '@/components/sections/Reviews'
import { WelcomeBand } from '@/components/sections/WelcomeBand'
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
      <main>
        <ClubHero locationId="harlingen" />
        <Amenities locationId="harlingen" />
        <Pricing locationId="harlingen" />
        <FloorStrip />
        <Reviews location={harlingen} />
        <HoursLocation location={harlingen} />
        <WelcomeBand location={harlingen} />
      </main>
      <Footer location={harlingen} />
    </>
  )
}
