import { describe, expect, it } from "vitest"
import { parsePeriod, periodPresets } from "./period"

const today = "2027-01-15"

describe("periodPresets", () => {
  it("counts back from today, both ends included", () => {
    const byLabel = Object.fromEntries(periodPresets(today).map((p) => [p.label, p.period]))

    expect(byLabel["Last 7 days"]).toEqual({ start: "2027-01-09", end: today })
    expect(byLabel["Last 30 days"]).toEqual({ start: "2026-12-17", end: today })
    expect(byLabel["This month"]).toEqual({ start: "2027-01-01", end: today })
  })
})

describe("parsePeriod", () => {
  it("takes a sensible range from the address bar", () => {
    expect(parsePeriod("2026-12-01", "2026-12-31", today)).toEqual({
      start: "2026-12-01",
      end: "2026-12-31",
    })
    expect(parsePeriod(today, today, today)).toEqual({ start: today, end: today })
  })

  it.each([
    [undefined, today],
    ["soon", today],
    ["2026-02-30", today],
    ["2027-01-10", "2027-01-01"],
    ["2027-01-01", "2027-02-01"],
    ["2025-01-01", today],
    ["1999-01-01", "1999-02-01"],
  ])("falls back to the default for %s to %s", (start, end) => {
    expect(parsePeriod(start, end, today)).toBeUndefined()
  })
})
