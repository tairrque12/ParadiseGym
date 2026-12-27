import { Navbar } from '@/components/sections/Navbar'
import { Gallery } from '@/components/sections/Gallery'
import { WelcomeBand } from '@/components/sections/WelcomeBand'
import { Footer } from '@/components/sections/Footer'
import { galleryMetadata } from '@/lib/seo'

export const metadata = galleryMetadata

export default function GalleryPage() {
  return (
    <>
      <Navbar locationChooser />
      <main>
        <Gallery />
        <WelcomeBand />
      </main>
      <Footer allLocations stickyBar />
    </>
  )
}
