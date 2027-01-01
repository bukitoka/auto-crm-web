/** The period Insights reports on. Days are `"YYYY-MM-DD"` in UTC, like the API's. */
export type Period = { start: string; end: string }

export const MAX_PERIOD_DAYS = 366
export const DEFAULT_PERIOD_DAYS = 30

const DAY = 24 * 60 * 60 * 1000

export const todayUtc = () => new Date().toISOString().slice(0, 10)

export const addDays = (day: string, days: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10)

export const lastDays = (days: number, today: string): Period => ({
  start: addDays(today, 1 - days),
  end: today,
})

export const thisMonth = (today: string): Period => ({
  start: `${today.slice(0, 7)}-01`,
  end: today,
})

export const periodPresets = (today: string) => [
  { label: "Last 7 days", period: lastDays(7, today) },
  { label: "Last 30 days", period: lastDays(DEFAULT_PERIOD_DAYS, today) },
  { label: "Last 90 days", period: lastDays(90, today) },
  { label: "This month", period: thisMonth(today) },
  { label: "Last 6 months", period: lastDays(182, today) },
  { label: "Last 12 months", period: lastDays(365, today) },
]

const isDay = (day: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day)) && addDays(day, 0) === day

/** The period in the address bar, or undefined (the default) if it isn't a usable one. */
export function parsePeriod(
  start: string | undefined,
  end: string | undefined,
  today: string,
): Period | undefined {
  if (!start || !end || !isDay(start) || !isDay(end)) return undefined
  if (start < "2000-01-01" || start > end || end > today) return undefined
  return end < addDays(start, MAX_PERIOD_DAYS) ? { start, end } : undefined
}
