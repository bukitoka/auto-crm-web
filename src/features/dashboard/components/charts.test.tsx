import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { ActivityHeatmap } from "./activity-heatmap"
import { DonutChart } from "./donut-chart"
import { PrioritySplit } from "./priority-split"
import {
  bucketLabel,
  ForecastChart,
  GrowthChart,
  monthLabel,
  OutcomesChart,
  RevenueChart,
} from "./trend-charts"

const quiet = {
  start: "2027-01-01",
  end: "2027-01-01",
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
        <RevenueChart data={[quiet]} previous={[quiet]} unit="day" />
        <OutcomesChart data={[quiet]} previous={[quiet]} unit="day" />
        <GrowthChart data={[quiet]} previous={[quiet]} unit="day" />
        <ForecastChart data={[{ month: "2026-10", deal_count: 0, total_value: 0 }]} />
        <DonutChart data={[]} label="Contacts" emptyText="No contacts yet." />
        <PrioritySplit data={[]} />
      </>,
    )
    expect(screen.getByText("No won deals in this period or the one before.")).toBeInTheDocument()
    expect(
      screen.getByText("No closed deals in this period or the one before."),
    ).toBeInTheDocument()
    expect(screen.getByText("No open tasks.")).toBeInTheDocument()
    expect(screen.getByText("No contacts yet.")).toBeInTheDocument()
  })

  it("totals a period against the one before", () => {
    render(
      <>
        <RevenueChart
          data={[{ ...quiet, won_value: 3000 }]}
          previous={[{ ...quiet, start: "2026-12-17", end: "2026-12-17", won_value: 2000 }]}
          unit="day"
        />
        <OutcomesChart
          data={[{ ...quiet, deals_won: 1, deals_lost: 3 }]}
          previous={[{ ...quiet, start: "2026-12-17", end: "2026-12-17", deals_lost: 2 }]}
          unit="day"
        />
      </>,
    )
    expect(screen.getByText("Won: $3K")).toBeInTheDocument()
    expect(screen.getAllByText("+50%")[0]).toHaveClass("text-success")
    expect(screen.getByText("vs $2K")).toBeInTheDocument()
    expect(screen.getByText("Up from zero")).toBeInTheDocument()
    // More lost deals is bad news, even though the number rose.
    expect(screen.getAllByText("+50%")).toHaveLength(2)
    expect(screen.getAllByText("+50%")[1]).toHaveClass("text-destructive")
  })

  it("labels buckets by day or by month", () => {
    expect(bucketLabel("2026-12-17", "week")).toBe("Dec 17")
    expect(bucketLabel("2026-12-01", "month")).toBe("Dec")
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
        previousTotal={2}
        data={[
          { day: "2026-10-01", count: 0 },
          { day: "2026-10-02", count: 4 },
        ]}
      />,
    )
    expect(
      screen.getByRole("img", {
        name: "4 activities in this period. Busiest day: Oct 2 with 4.",
      }),
    ).toBeInTheDocument()
  })
})
