import { describe, it, expect } from 'vitest'
import {
  MCALLEN_OPENS_LABEL,
  MCALLEN_NOW_OPEN_LABEL,
  isMcAllenOpen,
} from '@/lib/mcallen-opening'

describe('mcallen-opening', () => {
  it('uses evergreen now-open labels without Nov 28 or Grand Opening copy', () => {
    expect(MCALLEN_OPENS_LABEL).toMatch(/now open/i)
    expect(MCALLEN_NOW_OPEN_LABEL).toMatch(/now open/i)
    expect(MCALLEN_OPENS_LABEL).not.toMatch(/nov\s*28/i)
    expect(MCALLEN_OPENS_LABEL).not.toMatch(/grand opening/i)
    expect(MCALLEN_NOW_OPEN_LABEL).not.toMatch(/nov\s*28/i)
    expect(MCALLEN_NOW_OPEN_LABEL).not.toMatch(/grand opening/i)
  })

  it('treats dates on and after the opening day as open', () => {
    expect(isMcAllenOpen(new Date('2026-11-27T12:00:00-06:00'))).toBe(false)
    expect(isMcAllenOpen(new Date('2026-11-28T12:00:00-06:00'))).toBe(true)
    expect(isMcAllenOpen(new Date('2026-12-21T12:00:00-06:00'))).toBe(true)
  })
})
