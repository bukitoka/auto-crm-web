import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { ActivityHeatmap } from "./activity-heatmap"
import { DonutChart } from "./donut-chart"
import { PrioritySplit } from "./priority-split"
import { ForecastChart, GrowthChart, monthLabel, OutcomesChart, RevenueChart } from "./trend-charts"

const quiet = {
  month: "2026-10",
  won_value: 0,
  deals_won: 0,
  deals_lost: 0,
  new_contacts: 0,
  new_deals: 0,
}

describe("insight charts", () => {
  it("names months", () => {
    expect(monthLabel("2026-10")).toBe("Oct")
  })

  it("says why a chart is empty", () => {
    render(
      <>
        <RevenueChart data={[quiet]} />
        <OutcomesChart data={[quiet]} />
        <GrowthChart data={[quiet]} />
        <ForecastChart data={[{ month: "2026-10", deal_count: 0, total_value: 0 }]} />
        <DonutChart data={[]} label="Contacts" emptyText="No contacts yet." />
        <PrioritySplit data={[]} />
      </>,
    )
    expect(screen.getByText("No won deals in the last 6 months.")).toBeInTheDocument()
    expect(screen.getByText("No closed deals in the last 6 months.")).toBeInTheDocument()
    expect(screen.getByText("No open tasks.")).toBeInTheDocument()
    expect(screen.getByText("No contacts yet.")).toBeInTheDocument()
  })

  it("splits open tasks by priority", () => {
    render(
      <PrioritySplit
        data={[
          { priority: "high", count: 1 },
          { priority: "medium", count: 3 },
          { priority: "low", count: 0 },
        ]}
      />,
    )
    expect(screen.getByText("25%")).toBeInTheDocument()
    expect(screen.getByText("75%")).toBeInTheDocument()
  })

  it("summarises the heatmap in words", () => {
    render(
      <ActivityHeatmap
        data={[
          { day: "2026-10-01", count: 0 },
          { day: "2026-10-02", count: 4 },
        ]}
      />,
    )
    expect(
      screen.getByRole("img", {
        name: "4 activities in the last 12 weeks. Busiest day: Oct 2 with 4.",
      }),
    ).toBeInTheDocument()
  })
})
