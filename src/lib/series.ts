import type { ActivityType } from "@/features/activities/types"
import type { ContactStatus } from "@/features/contacts/types"

/**
 * Categorical colors, in their fixed order (validated for color blindness; see
 * docs/07-design-system.md). Always shown beside a text label.
 */
export const series = {
  blue: { color: "var(--series-blue)", soft: "bg-series-blue/12 text-series-blue" },
  orange: { color: "var(--series-orange)", soft: "bg-series-orange/12 text-series-orange" },
  emerald: { color: "var(--series-emerald)", soft: "bg-series-emerald/12 text-series-emerald" },
  violet: { color: "var(--series-violet)", soft: "bg-series-violet/12 text-series-violet" },
  amber: { color: "var(--series-amber)", soft: "bg-series-amber/12 text-series-amber" },
  pink: { color: "var(--series-pink)", soft: "bg-series-pink/12 text-series-pink" },
} as const

export type SeriesName = keyof typeof series

const order = Object.keys(series) as SeriesName[]

/** For user-defined categories such as pipeline stages: colored by position. */
export const seriesAt = (index: number) => series[order[index % order.length]]

export const contactStatusSeries: Record<ContactStatus, SeriesName> = {
  lead: "blue",
  prospect: "violet",
  customer: "emerald",
  churned: "orange",
}

export const activitySeries: Record<ActivityType, SeriesName> = {
  note: "amber",
  call: "blue",
  email: "violet",
  meeting: "pink",
  whatsapp: "emerald",
}
