import { JsonLd } from '@/components/json-ld'
import { Navbar } from '@/components/sections/Navbar'
import { Hero } from '@/components/sections/Hero'
import { GymFacts } from '@/components/sections/GymFacts'
import { Amenities } from '@/components/sections/Amenities'
import { Pricing } from '@/components/sections/Pricing'
import { Reviews } from '@/components/sections/Reviews'
import { HoursLocation } from '@/components/sections/HoursLocation'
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
        <Hero />
        <GymFacts />
        <Amenities />
        <Pricing />
        <Reviews />
        <HoursLocation />
      </main>
      <Footer location={harlingen} />
    </>
  )
}
