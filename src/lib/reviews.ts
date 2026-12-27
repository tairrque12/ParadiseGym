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
  /** The club's Google Maps listing. Null searches Maps for the club instead. */
  profileUrl: string | null
  reviews: readonly GoogleReview[]
}

/**
 * Only real reviews, copied word for word from Google, typos included. Add entries like
 *   { author: 'Name on Google', quote: 'Their exact words', rating: 5 }
 * and they appear on that club's page.
 */
export const GOOGLE_REVIEWS: Record<LocationId, ClubReviews> = {
  harlingen: {
    profileUrl:
      'https://www.google.com/maps/place/?q=place_id:ChIJpcuDvtmDb4YRZcdEz10UsaM',
    reviews: [
      {
        author: 'Narda Izaguirre',
        rating: 5,
        quote:
          "I've been coming here since before they moved to the new location, and I love this place! The equipment is great, the aesthetic is amazing, and the sauna is a huge plus. I live in Brownsville, and the 20 minute drive is completely worth it",
      },
      {
        author: 'Christy Vela',
        rating: 5,
        quote:
          "I've had a great experience at this gym! The facility is always clean, the equipment is well maintained, and the atmosphere is motivating. The staff is friendly, knowledgeable, and genuinely supportive. Whether you're a beginner or experienced, this gym creates an environment where you feel comfortable and encouraged. Highly recommend!",
      },
      {
        author: 'judi ensinia',
        rating: 5,
        quote:
          "Very clean gym, a lot of variety, they really put thought into how they set up all the machines. I'm not having to go from one side to the other. Their dumbbell options is loonnggg!! Being a woman, I appreciate the machines that require laying down or opening my legs, faced to the wall or away from the main area. I feel comfortable using those machines. The front desk is also very helpful.",
      },
      {
        author: 'Oziel Garza',
        rating: 5,
        quote:
          "High Quality Equipment, Great Atmosphere, & Great Staff. The past gyms that I've been to is always packed and jammed with people that you can never have room. But in Paradise, you get the workout & motivation that you need. 10/10 💯",
      },
      {
        author: 'Juan',
        rating: 5,
        quote:
          'Staff is very professional & easy going! Got set up & very satisfied with their customer service. The gym is super modern & the custom machines had me sold immediately! 100% recommended!',
      },
      {
        author: 'Jatniel Sánchez (South Texas Gutters)',
        rating: 5,
        quote:
          "Staff is great, equipment is perfect, and the environment is amazing. 10/10 one of the best gyms in the valley and it feels like it's never packed!",
      },
    ],
  },
  mcallen: {
    profileUrl:
      'https://www.google.com/maps/place/?q=place_id:ChIJ2W-r3gWhZYYRvG6797g_cI8',
    reviews: [
      {
        author: 'Carlos Ramirez',
        rating: 5,
        quote:
          "Sunday gym review! First impressions of this place were honestly amazing. The gym is incredibly spacious, with a very aesthetic design, clean setup, great lighting, and an atmosphere that makes you want to stay and train. Everything looks well put together, from the layout to the equipment. It's one of those gyms where you can appreciate both the environment and the training experience. Definitely a place worth checking out! and people should rerack their weights! Workers in the front always keeping the gym clean even during rush hours",
      },
      {
        author: 'Danny Z',
        rating: 5,
        quote:
          "Just got to see the inside before they opened the owner was very nice the gym is huge and a lot of weight plates a ton of top quality machines and free weights  a lot of them had custom work done the upholster design was like snake skin the weights go at least up to 150 pound dumbbells I'm sure there was heavier but i didn't get to see. The selection for the free weights and machines are abundant they have a posing room and saunas multiple leg machines and squat racks also the place is amazing.",
      },
      {
        author: 'Erick Rosado',
        rating: 5,
        quote:
          'Great gym overall. Good amenities. All brand new equipment. Staff is very welcoming.',
      },
      {
        author: 'Hernan Vela',
        rating: 5,
        quote:
          'Best gym in the valley. Once you go in you will know. The equipment is next level.',
      },
      {
        author: 'Joel Perez',
        rating: 5,
        quote:
          'HANDS DOWN…. BEST GYM IN THE VALLEY!!!',
      },
      {
        author: 'Focus fitness',
        rating: 5,
        quote:
          'Gods little gift to McAllen 💪🏽🙌🏽',
      },
    ],
  },
}

export function googleReviewsUrl(id: LocationId): string {
  return (
    GOOGLE_REVIEWS[id].profileUrl ??
    getMapsUrl(`Paradise Gym, ${LOCATIONS[id].address}`, 'desktop')
  )
}
