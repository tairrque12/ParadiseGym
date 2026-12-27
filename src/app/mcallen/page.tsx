import { JsonLd } from '@/components/json-ld'
import { Navbar } from '@/components/sections/Navbar'
import { ClubHero } from '@/components/sections/ClubHero'
import { Amenities } from '@/components/sections/Amenities'
import { Pricing } from '@/components/sections/Pricing'
import { HoursLocation } from '@/components/sections/HoursLocation'
import { Reviews } from '@/components/sections/Reviews'
import { WelcomeBand } from '@/components/sections/WelcomeBand'
import { Footer } from '@/components/sections/Footer'
import { LOCATIONS } from '@/lib/locations'
import { healthClubJsonLd, mcallenMetadata } from '@/lib/seo'

export const metadata = mcallenMetadata

export default function McAllenPage() {
  const mcallen = LOCATIONS.mcallen

  return (
    <>
      <JsonLd data={healthClubJsonLd(mcallen)} />
      <Navbar />
      <main>
        <ClubHero locationId="mcallen" />
        <Amenities locationId="mcallen" includeShowers={false} />
        <Pricing locationId="mcallen" />
        <Reviews location={mcallen} />
        <HoursLocation location={mcallen} />
        <WelcomeBand location={mcallen} />
      </main>
      <Footer location={mcallen} />
    </>
  )
}
