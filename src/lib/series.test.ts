import { expect, it } from "vitest"
import { activitySeries, contactStatusSeries, series, seriesAt } from "./series"

it("gives every category its own color and wraps for extra stages", () => {
  for (const names of [activitySeries, contactStatusSeries]) {
    expect(new Set(Object.values(names)).size).toBe(Object.keys(names).length)
  }
  expect(seriesAt(0)).toBe(series.blue)
  expect(seriesAt(6)).toBe(series.blue)
})
