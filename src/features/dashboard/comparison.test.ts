import { describe, expect, it } from "vitest"
import { compareValues } from "./comparison"

describe("compareValues", () => {
  it("gives direction and size in percent", () => {
    expect(compareValues(150, 100)).toEqual({ direction: "up", size: 50 })
    expect(compareValues(25, 100)).toEqual({ direction: "down", size: 75 })
    expect(compareValues(0, 4)).toEqual({ direction: "down", size: 100 })
    expect(compareValues(7, 7)).toEqual({ direction: "same" })
  })

  it("never turns a zero start into a percentage", () => {
    expect(compareValues(5, 0)).toEqual({ direction: "from-zero" })
    expect(compareValues(0, 0)).toEqual({ direction: "same" })
  })

  it("moves rates in points, including from zero", () => {
    expect(compareValues(0.75, 0.5, { rate: true })).toEqual({ direction: "up", size: 25 })
    expect(compareValues(0.5, 0, { rate: true })).toEqual({ direction: "up", size: 50 })
  })

  it("says nothing when a side has no value", () => {
    expect(compareValues(0.5, null, { rate: true })).toEqual({ direction: "unknown" })
    expect(compareValues(null, 0.5, { rate: true })).toEqual({ direction: "unknown" })
  })
})
