import { LOCATIONS, type LocationId } from '@/lib/locations'
import { getMapsUrl } from '@/lib/maps'

export type GoogleReview = {
  /** The reviewer's name exactly as Google shows it. */
  author: string
  /** The reviewer's own words, copied from Google. */
  quote: string
  rating?: 1 | 2 | 3 | 4 | 5
}

type ClubReviews = {
  /** The club's Google Business reviews link. Null opens its Google Maps listing. */
  profileUrl: string | null
  reviews: readonly GoogleReview[]
}

/**
 * Only real reviews, copied word for word from Google. Add entries like
 *   { author: 'Name on Google', quote: 'Their exact words', rating: 5 }
 * and they appear on that club's page.
 */
export const GOOGLE_REVIEWS: Record<LocationId, ClubReviews> = {
  harlingen: { profileUrl: null, reviews: [] },
  mcallen: { profileUrl: null, reviews: [] },
}

export function googleReviewsUrl(id: LocationId): string {
  return (
    GOOGLE_REVIEWS[id].profileUrl ??
    getMapsUrl(`Paradise Gym, ${LOCATIONS[id].address}`, 'desktop')
  )
}
