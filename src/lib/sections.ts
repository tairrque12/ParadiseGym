export const SECTION_IDS = {
  amenities: 'amenities',
  pricing: 'pricing',
  reviews: 'reviews',
  hours: 'hours',
  tour: 'tour',
} as const

export type SectionId = (typeof SECTION_IDS)[keyof typeof SECTION_IDS]

/** The plan picker, inside the pricing section. */
export const PLAN_PICKER_ID = 'find-your-plan'

export const GALLERY_PATH = '/gallery' as const

export const NAV_LINKS = [
  { label: 'Amenities', href: `/#${SECTION_IDS.amenities}` },
  { label: 'Gallery', href: GALLERY_PATH },
  { label: 'Pricing', href: `/#${SECTION_IDS.pricing}` },
  { label: 'Hours', href: `/#${SECTION_IDS.hours}` },
] as const
