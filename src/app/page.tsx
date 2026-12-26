import { JsonLd } from '@/components/json-ld'
import { LightsOn } from '@/components/lights-on'
import { Navbar } from '@/components/sections/Navbar'
import { ChooseLocation } from '@/components/sections/ChooseLocation'
import { Footer } from '@/components/sections/Footer'
import { homeLocationsJsonLd } from '@/lib/seo'

export default function Home() {
  return (
    <>
      <JsonLd data={homeLocationsJsonLd()} />
      <LightsOn />
      <Navbar locationChooser />
      <div className="bg-night text-chalk">
        <ChooseLocation />
      </div>
      <Footer allLocations />
    </>
  )
}
