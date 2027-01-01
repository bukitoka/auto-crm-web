export type Change =
  /** One side has no value at all (a rate with nothing closed), so nothing can be said. */
  | { direction: "unknown" }
  | { direction: "same" }
  /** There was nothing before, so a percentage would be meaningless. */
  | { direction: "from-zero" }
  /** `size` is a percentage of the previous value, or percentage points for rates. */
  | { direction: "up" | "down"; size: number }

/** How `current` moved from `previous`. Rates (0–1) move in points, everything else in percent. */
export function compareValues(
  current: number | null,
  previous: number | null,
  { rate = false } = {},
): Change {
  if (current === null || previous === null) return { direction: "unknown" }
  if (current === previous) return { direction: "same" }
  if (previous === 0 && !rate) return { direction: "from-zero" }
  const size = rate ? (current - previous) * 100 : ((current - previous) / previous) * 100
  return { direction: size > 0 ? "up" : "down", size: Math.abs(size) }
}
