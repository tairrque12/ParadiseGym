import { Navbar } from '@/components/sections/Navbar'
import { Footer } from '@/components/sections/Footer'
import { privacyMetadata } from '@/lib/seo'

export const metadata = privacyMetadata

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="bg-night text-white">
        <article className="mx-auto max-w-[720px] px-[22px] pb-20 pt-[calc(var(--header-height,4rem)+2.5rem)] lg:px-14 lg:pb-28 lg:pt-[calc(var(--header-height,4rem)+3.5rem)]">
          <h1 className="sign text-[clamp(2.75rem,8vw,4.5rem)] text-white">
            How we use analytics
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-steel">
            Paradise Gym uses PostHog on public pages to understand how the site
            is used—page views, clicks, heatmaps, and session replays—so we can
            improve the experience. This page explains what that means in plain
            English.
          </p>

          <section className="mt-12 space-y-4 border-t border-white/15 pt-10">
            <h2 className="text-2xl font-bold text-white">
              What we collect on public pages
            </h2>
            <p className="text-lg leading-relaxed text-steel">
              On pages like the home page, club pages, gallery, and this privacy
              page, PostHog may record anonymous usage data: which pages you
              open, what you click, scroll and mouse movement for heatmaps, and
              session replays of the public site. Events are tagged with the app
              name <span className="text-white">paradise-gym</span> so they
              stay separate in our analytics project.
            </p>
          </section>

          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-bold text-white">
              Forms and personal details
            </h2>
            <p className="text-lg leading-relaxed text-steel">
              Tour-request and membership-request form fields (name, email,
              phone, and notes) are masked in session replays. We do not send
              your name, email, phone number, or message text as analytics
              properties. Conversion events only include non-personal context
              such as which club page you were on and where a button was placed.
            </p>
          </section>

          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-bold text-white">
              Admin pages are excluded
            </h2>
            <p className="text-lg leading-relaxed text-steel">
              Analytics, heatmaps, and session replays are turned off for{' '}
              <span className="text-white">/admin</span> and any path under
              it. Those routes are never captured.
            </p>
          </section>

          <section className="mt-10 space-y-4">
            <h2 className="text-2xl font-bold text-white">
              Questions
            </h2>
            <p className="text-lg leading-relaxed text-steel">
              If you have questions about this practice, contact the club by
              phone using the number listed in the site footer for your
              location.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  )
}
