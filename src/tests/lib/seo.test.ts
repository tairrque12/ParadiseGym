import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import sitemap from '@/app/sitemap'
import robots from '@/app/robots'
import { CONTACT } from '@/lib/contact'
import { LOCATIONS } from '@/lib/locations'
import { googleReviewsUrl } from '@/lib/reviews'
import {
  INDEXABLE_PATHS,
  OG_IMAGE_ALT,
  OG_IMAGE_PATH,
  ROBOTS_DISALLOW_PATHS,
  ROBOTS_USER_AGENTS,
  SITE_ORIGIN,
  absoluteUrl,
  galleryMetadata,
  galleryPageCopy,
  gymLocationJsonLd,
  harlingenMetadata,
  harlingenPageCopy,
  healthClubJsonLd,
  homeLocationsJsonLd,
  homePageCopy,
  jsonLdScriptContent,
  mcallenMetadata,
  mcallenPageCopy,
  rootMetadata,
  websiteJsonLd,
} from '@/lib/seo'

const FORBIDDEN_KEYS = [
  'aggregateRating',
  'review',
  'reviews',
  'geo',
  'latitude',
  'longitude',
  'ratingValue',
  'reviewCount',
]

const UNCONFIRMED_CLAIMS = [
  'open gym',
  'custom-built',
  'custom built',
  'built in-house',
  'founding',
]

function keysDeep(value: unknown, found: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const item of value) keysDeep(item, found)
    return found
  }

  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      found.push(key)
      keysDeep(child, found)
    }
  }

  return found
}

function metadataText(metadata: {
  title?: unknown
  description?: unknown
}): string {
  return `${String(metadata.title ?? '')}\n${String(metadata.description ?? '')}`
}

describe('sitemap and robots', () => {
  it('lists the public pages on the production origin', () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([
      'https://www.paradisegymofficial.com',
      'https://www.paradisegymofficial.com/harlingen',
      'https://www.paradisegymofficial.com/mcallen',
      'https://www.paradisegymofficial.com/gallery',
      'https://www.paradisegymofficial.com/privacy',
    ])
    expect(INDEXABLE_PATHS).toEqual([
      '/',
      '/harlingen',
      '/mcallen',
      '/gallery',
      '/privacy',
    ])
  })

  it('allows crawling and points at the sitemap', () => {
    const config = robots()
    expect(config.sitemap).toBe('https://www.paradisegymofficial.com/sitemap.xml')
    expect(Array.isArray(config.rules)).toBe(true)
    const rules = config.rules as {
      userAgent: string
      allow: string
      disallow: string[]
    }[]
    expect(rules.map((rule) => rule.userAgent)).toEqual([...ROBOTS_USER_AGENTS])
    for (const rule of rules) {
      expect(rule.allow).toBe('/')
      expect(rule.disallow).toEqual([...ROBOTS_DISALLOW_PATHS])
    }
  })
})

describe('page metadata', () => {
  const pages = [
    { name: 'home', metadata: rootMetadata, copy: homePageCopy() },
    { name: 'harlingen', metadata: harlingenMetadata, copy: harlingenPageCopy() },
    { name: 'mcallen', metadata: mcallenMetadata, copy: mcallenPageCopy() },
    { name: 'gallery', metadata: galleryMetadata, copy: galleryPageCopy() },
  ]

  it('gives each page its own factual title, description, and canonical', () => {
    expect(rootMetadata.metadataBase).toEqual(new URL(SITE_ORIGIN))

    const titles = pages.map((page) => page.metadata.title)
    expect(new Set(titles).size).toBe(titles.length)

    expect(titles).toEqual([
      'Paradise Gym — Harlingen & McAllen, TX Strength & Bodybuilding Gyms',
      'Paradise Gym Harlingen, TX — 7,500 Sq Ft Strength Gym & Sauna',
      'Paradise Gym McAllen, TX — 20,000 Sq Ft Strength Gym & Sauna',
      'Paradise Gym Gallery — Harlingen & McAllen, TX',
    ])

    for (const page of pages) {
      expect(page.metadata.description).toBe(page.copy.description)
      expect(page.metadata.alternates?.canonical).toBe(absoluteUrl(page.copy.path))
      const expectedImage =
        page.name === 'mcallen'
          ? {
              url: 'https://www.paradisegymofficial.com/images/gallery/dumbbell-rack.png',
              alt: 'Paradise Gym McAllen training floor',
            }
          : page.name === 'harlingen'
            ? {
                url: 'https://www.paradisegymofficial.com/images/gallery/gym-floor.png',
                alt: 'Paradise Gym Harlingen training floor',
              }
            : {
                url: 'https://www.paradisegymofficial.com/images/gallery/gym-floor.png',
                alt: OG_IMAGE_ALT,
              }
      expect(page.metadata.openGraph).toMatchObject({
        title: page.copy.title,
        description: page.copy.description,
        url: absoluteUrl(page.copy.path),
        siteName: 'Paradise Gym',
        type: 'website',
        images: [expect.objectContaining(expectedImage)],
      })
      expect(page.metadata.twitter).toMatchObject({
        card: 'summary_large_image',
        title: page.copy.title,
        description: page.copy.description,
        images: [expectedImage],
      })
      expect(metadataText(page.metadata).toLowerCase()).not.toContain('open gym')
      for (const claim of UNCONFIRMED_CLAIMS) {
        expect(metadataText(page.metadata).toLowerCase()).not.toContain(claim)
      }
    }
  })

  it('uses an existing gym-floor photo for the share image', () => {
    expect(OG_IMAGE_PATH).toBe('/images/gallery/gym-floor.png')
    expect(
      existsSync(path.join(process.cwd(), 'public', OG_IMAGE_PATH))
    ).toBe(true)
  })

  it('describes the home chooser across both Rio Grande Valley clubs', () => {
    expect(homePageCopy().title).toBe('Paradise Gym — Harlingen & McAllen, TX Strength & Bodybuilding Gyms')
    expect(homePageCopy().description).toMatch(/Harlingen and McAllen/i)
    expect(homePageCopy().description).not.toMatch(/UNIT 16A|956-990-5277/)
    expect(rootMetadata.openGraph?.url).toBe('https://www.paradisegymofficial.com')
  })

  it('describes Harlingen with the posted address, hours, and phone', () => {
    expect(harlingenPageCopy().description).toBe(
      'Strength and bodybuilding gym in Harlingen, TX with infrared sauna and a posing room. From $39.99/mo + tax. 6201 FM 106 UNIT 16A, Harlingen, TX 78550. Mon – Fri 5am – Midnight; Saturday 8am – 8pm; Sunday 9am – 5pm. 956-990-5277.'
    )
    expect(harlingenMetadata.openGraph?.url).toBe(
      'https://www.paradisegymofficial.com/harlingen'
    )
  })

  it('describes McAllen with the posted address, hours, and phone', () => {
    expect(mcallenPageCopy().description).toBe(
      'Strength and bodybuilding gym in McAllen, TX with infrared sauna and a posing room. From $39.99/mo + tax. 1001 N. Jackson Road, McAllen, TX 78501. Mon – Fri 5am – Midnight; Saturday 8am – 8pm; Sunday 9am – 5pm. 956-328-5077.'
    )
    expect(mcallenMetadata.openGraph?.description).toBe(mcallenPageCopy().description)
    expect(mcallenPageCopy().description).not.toMatch(/sq ft|shower|pre-?sale|opens nov/i)
  })
})

describe('WebSite and location JSON-LD', () => {
  it('describes the public site from home page copy', () => {
    const data = websiteJsonLd()
    expect(data).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Paradise Gym',
      url: 'https://www.paradisegymofficial.com',
      description: homePageCopy().description,
    })
    expect(() => JSON.parse(jsonLdScriptContent(data))).not.toThrow()
  })

  it('bundles both club locations on the home chooser graph', () => {
    const graph = homeLocationsJsonLd()
    expect(graph['@graph']).toHaveLength(2)
    expect(graph['@graph'].map((node) => node.name)).toEqual([
      'Paradise Gym Harlingen',
      'Paradise Gym McAllen',
    ])
    expect(() => JSON.parse(jsonLdScriptContent(graph))).not.toThrow()
  })

  it('describes the Harlingen club from the posted contact data', () => {
    const data = gymLocationJsonLd(LOCATIONS.harlingen)

    expect(data).toEqual({
      '@context': 'https://schema.org',
      '@type': ['ExerciseGym', 'HealthClub', 'LocalBusiness'],
      '@id': 'https://www.paradisegymofficial.com/harlingen#gym',
      priceRange: '$39.99–$499.99',
      name: 'Paradise Gym Harlingen',
      url: 'https://www.paradisegymofficial.com/harlingen',
      telephone: CONTACT.phone,
      image: 'https://www.paradisegymofficial.com/images/gallery/gym-floor.png',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '6201 FM 106 UNIT 16A',
        addressLocality: 'Harlingen',
        addressRegion: 'TX',
        postalCode: '78550',
        addressCountry: 'US',
      },
      sameAs: [
        CONTACT.instagram,
        CONTACT.tiktok,
        'https://www.google.com/maps/place/?q=place_id:ChIJpcuDvtmDb4YRZcdEz10UsaM',
      ],
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
          ],
          opens: '05:00',
          closes: '00:00',
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Saturday'],
          opens: '08:00',
          closes: '20:00',
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Sunday'],
          opens: '09:00',
          closes: '17:00',
        },
      ],
    })
  })

  it('keeps healthClubJsonLd as an alias for gymLocationJsonLd', () => {
    expect(healthClubJsonLd(LOCATIONS.harlingen)).toEqual(
      gymLocationJsonLd(LOCATIONS.harlingen)
    )
  })

  it('describes McAllen with its own phone, hours, and club photo', () => {
    const data = gymLocationJsonLd(LOCATIONS.mcallen)

    expect(data).toEqual({
      '@context': 'https://schema.org',
      '@type': ['ExerciseGym', 'HealthClub', 'LocalBusiness'],
      '@id': 'https://www.paradisegymofficial.com/mcallen#gym',
      priceRange: '$39.99–$499.99',
      name: 'Paradise Gym McAllen',
      url: 'https://www.paradisegymofficial.com/mcallen',
      telephone: LOCATIONS.mcallen.phone,
      image: 'https://www.paradisegymofficial.com/images/gallery/dumbbell-rack.png',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '1001 N. Jackson Road',
        addressLocality: 'McAllen',
        addressRegion: 'TX',
        postalCode: '78501',
        addressCountry: 'US',
      },
      sameAs: [
        CONTACT.instagram,
        CONTACT.tiktok,
        'https://www.google.com/maps/place/?q=place_id:ChIJ2W-r3gWhZYYRvG6797g_cI8',
      ],
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
          ],
          opens: '05:00',
          closes: '00:00',
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Saturday'],
          opens: '08:00',
          closes: '20:00',
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Sunday'],
          opens: '09:00',
          closes: '17:00',
        },
      ],
    })
    expect(data.image).toBe(
      'https://www.paradisegymofficial.com/images/gallery/dumbbell-rack.png'
    )
    expect(data.telephone).not.toBe(CONTACT.phone)
    expect(JSON.stringify(data)).not.toMatch(/coming soon|grand opening|pre-?sale/i)
  })

  it('does not emit ratings, reviews, or coordinates', () => {
    for (const location of [LOCATIONS.harlingen, LOCATIONS.mcallen]) {
      const data = healthClubJsonLd(location)
      const keys = keysDeep(data)

      for (const forbidden of FORBIDDEN_KEYS) {
        expect(keys).not.toContain(forbidden)
      }

      expect(data.sameAs).toEqual([
        'https://www.instagram.com/paradisegymrgv',
        'https://www.tiktok.com/@theparadisegymrgv',
        googleReviewsUrl(location.id),
      ])
      expect(data.sameAs.join(' ')).not.toMatch(/yelp|facebook/i)
      expect(JSON.stringify(data).toLowerCase()).not.toContain('custom-built')
      expect(JSON.stringify(data).toLowerCase()).not.toContain('open gym')
    }
  })

  it('refuses to invent hours or an address it cannot read', () => {
    expect(() =>
      healthClubJsonLd({
        ...LOCATIONS.harlingen,
        hours: [{ days: 'Funday', time: '5am – Midnight' }],
      })
    ).toThrow(/Funday/)

    expect(() =>
      healthClubJsonLd({
        ...LOCATIONS.mcallen,
        address: 'somewhere in McAllen',
      })
    ).toThrow(/address/i)
  })

  it('escapes angle brackets in the script payload', () => {
    const content = jsonLdScriptContent({
      ...healthClubJsonLd(LOCATIONS.harlingen),
      name: 'Paradise Gym <Harlingen>',
    })

    expect(content).toContain('\\u003c')
    expect(content).not.toContain('<')
    expect(JSON.parse(content).name).toBe('Paradise Gym <Harlingen>')
  })
})
