import {
  formatTimeLabel,
  getGymHoursForDate,
  GYM_TIMEZONE,
} from '@/lib/gym-hours'

export type OpenStatus = {
  state: 'open' | 'closed' | 'holiday'
  label: string
}

/** Fixed-date holidays when the posted hours may not apply. */
const HOLIDAYS = new Set(['01-01', '07-04', '12-24', '12-25', '12-31'])

export function gymClock(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: GYM_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (type: string) => parts.find((part) => part.type === type)!.value

  const date = `${get('year')}-${get('month')}-${get('day')}`
  return {
    date,
    /** 0 is Sunday */
    weekday: new Date(`${date}T12:00:00Z`).getUTCDay(),
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  }
}

function isHoliday(date: string, weekday: number): boolean {
  if (HOLIDAYS.has(date.slice(5))) return true
  const [, month, day] = date.split('-').map(Number)
  // Thanksgiving: fourth Thursday of November
  return month === 11 && weekday === 4 && day >= 22 && day <= 28
}

function shortTime(minutes: number): string {
  if (minutes === 24 * 60) return 'midnight'
  return formatTimeLabel(minutes).replace(':00', '').replace(' ', '').toLowerCase()
}

/** Both gyms post the same hours, so one status covers either location. */
export function getOpenStatus(now = new Date()): OpenStatus {
  const { date, weekday, minutes } = gymClock(now)

  if (isHoliday(date, weekday)) {
    return { state: 'holiday', label: 'Holiday hours may apply today' }
  }

  const today = getGymHoursForDate(date)!
  if (minutes < today.openMinutes) {
    return { state: 'closed', label: `Closed, opens at ${shortTime(today.openMinutes)}` }
  }
  if (minutes < today.closeMinutes) {
    return { state: 'open', label: `Open now until ${shortTime(today.closeMinutes)}` }
  }

  const next = new Date(`${date}T12:00:00Z`)
  next.setUTCDate(next.getUTCDate() + 1)
  const nextDate = next.toISOString().slice(0, 10)
  if (isHoliday(nextDate, next.getUTCDay())) {
    return { state: 'closed', label: 'Closed for tonight' }
  }
  const tomorrow = getGymHoursForDate(nextDate)!
  return {
    state: 'closed',
    label: `Closed, opens tomorrow at ${shortTime(tomorrow.openMinutes)}`,
  }
}
