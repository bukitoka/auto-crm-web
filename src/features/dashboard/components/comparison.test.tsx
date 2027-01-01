import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { LocaleProvider } from "@/lib/i18n/client"
import { makeDashboardSummary } from "@/test/factories"
import { Delta } from "./comparison"
import { CountBarChart } from "./count-bar-chart"
import { KpiCards } from "./kpi-cards"
import { TeamLeaderboard } from "./team-leaderboard"

const base = makeDashboardSummary()
const summary = makeDashboardSummary({
  won_value: 500,
  win_rate: 0.5,
  new_leads: 3,
  previous: { ...base.previous, won_value: 1000, win_rate: null },
})

describe("period comparisons", () => {
  it("compares the KPI tiles with the period before, and only those with history", () => {
    render(<KpiCards summary={summary} />)

    expect(screen.getByText("−50%")).toBeInTheDocument()
    expect(screen.getByText("vs $1K")).toBeInTheDocument()
    expect(screen.getByText("No earlier data")).toBeInTheDocument()
    expect(screen.getByText("Up from zero")).toBeInTheDocument()
    // Open pipeline is a snapshot: its tile carries no comparison.
    expect(screen.getByRole("link", { name: /Open pipeline/ })).not.toHaveTextContent("vs")
  })

  it("shows rate changes in points and an unchanged figure as such", () => {
    render(
      <>
        <Delta current={0.6} previous={0.4} kind="rate" />
        <Delta current={4} previous={4} />
        <Delta current={null} previous={200} kind="money" />
      </>,
    )

    expect(screen.getByText("+20 pts")).toBeInTheDocument()
    expect(screen.getByText("vs 40%")).toBeInTheDocument()
    expect(screen.getByText("No change")).toBeInTheDocument()
    expect(screen.getByText("Nothing to compare")).toBeInTheDocument()
  })

  it("speaks Bahasa", () => {
    render(
      <LocaleProvider locale="id">
        <Delta current={3} previous={0} />
      </LocaleProvider>,
    )

    expect(screen.getByText("Naik dari nol")).toBeInTheDocument()
    expect(screen.getByText("dibanding 0")).toBeInTheDocument()
  })

  it("compares each person's wins", () => {
    render(
      <TeamLeaderboard
        team={[
          {
            user: { id: "u1", full_name: "Ada Admin", avatar_url: null },
            open_deals_value: 10,
            won_value: 150,
            previous_won_value: 100,
            open_tasks: 1,
          },
        ]}
      />,
    )

    expect(screen.getByText("+50%")).toBeInTheDocument()
    expect(screen.getByText("vs $100")).toBeInTheDocument()
  })

  it("keeps a chart with only earlier counts and says what the thin bars are", () => {
    render(
      <CountBarChart
        data={[{ name: "Calls", count: 0, previous: 2 }]}
        label="Last 30 days"
        previousLabel="30 days before"
      />,
    )

    expect(screen.getByText("Thin faded bars: 30 days before")).toBeInTheDocument()
  })
})
