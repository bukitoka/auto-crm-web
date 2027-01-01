export const LOST_REASONS = [
  { value: "price", label: "Price too high" },
  { value: "competitor", label: "Chose a competitor" },
  { value: "no_budget", label: "No budget" },
  { value: "no_response", label: "Stopped responding" },
  { value: "timing", label: "Bad timing" },
  { value: "other", label: "Other" },
] as const

export type LostReason = (typeof LOST_REASONS)[number]["value"]

export const lostReasonLabel = (reason: LostReason | null) =>
  LOST_REASONS.find((item) => item.value === reason)?.label ?? "No reason given"
