import { describe, expect, it } from 'vitest'
import { getOpenStatus } from '@/lib/open-status'

const at = (iso: string) => getOpenStatus(new Date(iso))

describe('getOpenStatus', () => {
  it('follows the posted hours in Central time', () => {
    // Wednesday 16 December 2026
    expect(at('2026-12-16T15:00:00-06:00')).toEqual({
      state: 'open',
      label: 'Open now until midnight',
    })
    expect(at('2026-12-16T04:59:00-06:00').label).toBe('Closed, opens at 5am')
    expect(at('2026-12-16T05:00:00-06:00').state).toBe('open')
    // Midnight closes the day; the next morning's hours apply
    expect(at('2026-12-17T00:00:00-06:00').label).toBe('Closed, opens at 5am')
  })

  it('uses weekend hours', () => {
    expect(at('2026-12-19T12:00:00-06:00').label).toBe('Open now until 8pm')
    expect(at('2026-12-19T20:00:00-06:00').label).toBe('Closed, opens tomorrow at 9am')
    expect(at('2026-12-20T17:00:00-06:00').label).toBe('Closed, opens tomorrow at 5am')
  })

  it('handles daylight saving time', () => {
    expect(at('2026-07-15T05:00:00-05:00').state).toBe('open')
  })

  it('never claims to be open on a holiday', () => {
    for (const day of ['2026-12-25', '2026-12-24', '2027-01-01', '2026-11-26']) {
      expect(at(`${day}T12:00:00-06:00`).state).toBe('holiday')
    }
    // The night before a holiday does not promise an opening time
    expect(at('2027-07-03T21:00:00-05:00').label).toBe('Closed for tonight')
  })
})
