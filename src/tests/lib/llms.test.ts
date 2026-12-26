import { describe, expect, it } from 'vitest'
import { GET } from '@/app/llms.txt/route'
import { CONTACT } from '@/lib/contact'
import { LOCATIONS } from '@/lib/locations'
import { MEMBERSHIP_OPTIONS } from '@/lib/membership-options'
import { INDEXABLE_PATHS, SITE_ORIGIN, absoluteUrl } from '@/lib/seo'
import { llmsTxtBody } from '@/lib/llms'

describe('llms.txt', () => {
  it('summarizes verified club facts and public pages', () => {
    const body = llmsTxtBody()

    expect(body).toContain('# Paradise Gym')
    expect(body).toContain(SITE_ORIGIN)
    expect(body).toContain(CONTACT.instagram)
    expect(body).toContain(CONTACT.tiktok)
    expect(body).toContain(LOCATIONS.harlingen.address)
    expect(body).toContain(LOCATIONS.mcallen.address)
    expect(body).toContain(LOCATIONS.harlingen.phone)
    expect(body).toContain(LOCATIONS.mcallen.phone)
    for (const option of MEMBERSHIP_OPTIONS) {
      expect(body).toContain(option.price)
    }
    for (const path of INDEXABLE_PATHS) {
      expect(body).toContain(absoluteUrl(path))
    }
    expect(body.toLowerCase()).not.toMatch(/@gmail\.com/)
  })

  it('serves plain text from the route handler', async () => {
    const response = GET()
    expect(response.headers.get('Content-Type')).toContain('text/plain')
    const text = await response.text()
    expect(text).toBe(llmsTxtBody())
    expect(text.length).toBeGreaterThan(200)
  })
})