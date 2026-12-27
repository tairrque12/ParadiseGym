import { CONTACT, HOURS } from '@/lib/contact'
import { LOCATION_LIST } from '@/lib/locations'
import { ANNUAL_FEE, MEMBERSHIP_OPTIONS, PRICING_DISCOUNT_NOTE } from '@/lib/membership-options'
import {
  INDEXABLE_PATHS,
  SITE_NAME,
  SITE_ORIGIN,
  absoluteUrl,
  homePageCopy,
} from '@/lib/seo'

function formatHours(): string {
  return HOURS.map((row) => `${row.days}: ${row.time}`).join('; ')
}

/** Plain-text summary for https://paradisegymofficial.com/llms.txt (verified repo facts only). */
export function llmsTxtBody(): string {
  const lines: string[] = [
    `# ${SITE_NAME}`,
    '',
    `> ${homePageCopy().description}`,
    '',
    '## About',
    '',
    `${SITE_NAME} operates two gyms in the Rio Grande Valley, Texas: Harlingen and McAllen.`,
    'The public site lets visitors choose a location, view amenities and membership pricing, and start membership checkout through ABC Fitness.',
    '',
    '## Locations',
    '',
  ]

  for (const location of LOCATION_LIST) {
    const amenityLine =
      location.id === 'harlingen'
        ? 'Showers, infrared sauna, and posing room (included with membership).'
        : 'Infrared sauna and posing room (included with membership).'
    lines.push(
      `### ${SITE_NAME} ${location.name}`,
      `- URL: ${absoluteUrl(location.href)}`,
      `- Address: ${location.address}`,
      `- Phone: ${location.phone}`,
      `- Floor: ${location.sqft.toLocaleString('en-US')} sq ft`,
      `- Hours: ${formatHours()}`,
      `- Amenities: ${amenityLine}`,
      ''
    )
  }

  lines.push(
    '## Membership options (posted on site)',
    '',
    ...MEMBERSHIP_OPTIONS.map(
      (option) =>
        `- ${option.name}: ${option.price}${option.priceNote ? ` ${option.priceNote}` : ''}${option.subLabel ? ` (${option.subLabel})` : ''}`
    ),
    '',
    `Monthly plans also have a ${ANNUAL_FEE.amount} + tax annual fee, ${ANNUAL_FEE.timing}. The shortest online pass is the Week Pass.`,
    PRICING_DISCOUNT_NOTE,
    '',
    '## Contact and social',
    '',
    `- Website: ${SITE_ORIGIN}`,
    `- Instagram: ${CONTACT.instagram}`,
    `- TikTok: ${CONTACT.tiktok}`,
    '',
    'No public email address is listed on the site. Memberships are sold through ABC Fitness checkout.',
    '',
    '## Key public pages',
    '',
    ...INDEXABLE_PATHS.map((path) => `- ${absoluteUrl(path)}`),
    '',
    '## Optional',
    '',
    `- Full sitemap: ${absoluteUrl('/sitemap.xml')}`,
    `- Robots: ${absoluteUrl('/robots.txt')}`,
    ''
  )

  return lines.join('\n')
}