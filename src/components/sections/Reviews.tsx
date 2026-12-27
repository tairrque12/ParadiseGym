import type { GymLocation } from '@/lib/locations'
import { GOOGLE_REVIEWS, googleReviewsUrl } from '@/lib/reviews'
import { SECTION_IDS } from '@/lib/sections'

export function Reviews({ location }: { location: GymLocation }) {
  const { reviews } = GOOGLE_REVIEWS[location.id]

  return (
    <section
      id={SECTION_IDS.reviews}
      aria-labelledby="reviews-heading"
      className="bg-chalk text-night"
    >
      <div className="mx-auto max-w-[1500px] px-5 md:px-8 lg:px-10">
        <div className="border-t-2 border-night py-12 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2
                id="reviews-heading"
                className="sign text-[clamp(2.75rem,6.6vw,6rem)]"
              >
                Member reviews
              </h2>
              <p className="mt-4 text-lg">
                See what members say about Paradise Gym {location.name} on Google.
              </p>
            </div>
            <a
              href={googleReviewsUrl(location.id)}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="google-reviews-link"
              className="btn btn-ink max-sm:w-full"
            >
              Read reviews on Google
            </a>
          </div>

          {reviews.length > 0 ? (
            <ul className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => (
                <li
                  key={`${review.author}-${review.quote}`}
                  className="flex flex-col rounded-[6px] bg-white p-6"
                >
                  {review.rating ? (
                    <p
                      role="img"
                      aria-label={`${review.rating} out of 5 stars`}
                      className="mb-3 text-lg text-vinyl"
                    >
                      {'★'.repeat(review.rating)}
                    </p>
                  ) : null}
                  <blockquote className="text-lg">{review.quote}</blockquote>
                  <p className="mt-auto pt-5 font-semibold">{review.author}</p>
                  <p className="mt-1 text-[15px]">Review from Google</p>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  )
}
