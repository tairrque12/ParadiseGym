import { Navbar } from '@/components/sections/Navbar'
import { ChooseLocation } from '@/components/sections/ChooseLocation'

export default function Home() {
  return (
    <>
      <Navbar locationChooser />
      <div className="bg-obsidian text-alabaster">
        <ChooseLocation />
      </div>
    </>
  )
}
