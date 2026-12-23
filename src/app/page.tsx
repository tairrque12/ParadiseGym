import { LightsOn } from '@/components/lights-on'
import { Navbar } from '@/components/sections/Navbar'
import { ChooseLocation } from '@/components/sections/ChooseLocation'
import { Footer } from '@/components/sections/Footer'

export default function Home() {
  return (
    <>
      <LightsOn />
      <Navbar locationChooser />
      <div className="bg-night text-chalk">
        <ChooseLocation />
      </div>
      <Footer allLocations />
    </>
  )
}
