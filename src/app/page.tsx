import { Navbar } from '@/components/sections/Navbar'
import { ChooseLocation } from '@/components/sections/ChooseLocation'
import { Footer } from '@/components/sections/Footer'

export default function Home() {
  return (
    <>
      <Navbar locationChooser />
      <div className="bg-obsidian text-alabaster">
        <ChooseLocation />
      </div>
      <Footer />
    </>
  )
}
