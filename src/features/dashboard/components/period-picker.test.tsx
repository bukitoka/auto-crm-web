import { screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { renderWithUser } from "@/test/render"
import { PeriodPicker } from "./period-picker"

const setParams = vi.fn()
vi.mock("@/hooks/use-search-param-updater", () => ({
  useSearchParamUpdater: () => ({ setParams, isPending: false }),
}))

const today = "2027-01-15"
const usual = { start: "2026-12-17", end: today }

describe("PeriodPicker", () => {
  beforeEach(() => setParams.mockClear())

  it("names a preset period, otherwise its dates", () => {
    const { rerender } = renderWithUser(<PeriodPicker value={usual} today={today} />)
    expect(screen.getByRole("button", { name: /Choose period/ })).toHaveTextContent("Last 30 days")

    rerender(<PeriodPicker value={{ start: "2026-11-01", end: "2026-11-10" }} today={today} />)
    expect(screen.getByRole("button", { name: /Choose period/ })).toHaveTextContent(
      "Nov 1 – Nov 10, 2026",
    )
  })

  it("puts a chosen preset in the address bar, and clears it for the default", async () => {
    const { user } = renderWithUser(<PeriodPicker value={usual} today={today} />)

    await user.click(screen.getByRole("button", { name: /Choose period/ }))
    await user.click(screen.getByRole("button", { name: "Last 7 days" }))
    expect(setParams).toHaveBeenLastCalledWith({ from: "2027-01-09", to: today })

    await user.click(screen.getByRole("button", { name: /Choose period/ }))
    await user.click(screen.getByRole("button", { name: "Last 30 days" }))
    expect(setParams).toHaveBeenLastCalledWith({ from: undefined, to: undefined })
  })

  it("applies a range picked on the calendar", async () => {
    const { user } = renderWithUser(<PeriodPicker value={usual} today={today} />)

    await user.click(screen.getByRole("button", { name: /Choose period/ }))
    // The first click after a finished range starts a new one.
    await user.click(screen.getByRole("button", { name: /January 4th, 2027/ }))
    await user.click(screen.getByRole("button", { name: /January 8th, 2027/ }))
    await user.click(screen.getByRole("button", { name: "Show this period" }))

    expect(setParams).toHaveBeenLastCalledWith({ from: "2027-01-04", to: "2027-01-08" })
  })
})
