"use client"

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts"
import { EmptyState } from "@/components/shared/empty-state"
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { formatCompactCurrency, formatCurrency } from "@/lib/format"
import { series } from "@/lib/series"
import type { MonthForecast, MonthTrend } from "../types"

/** "2026-10" -> "Oct" */
export const monthLabel = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    timeZone: "UTC",
  })

const tick = { fill: "var(--muted-foreground)" }
const frame = "aspect-auto h-56 w-full"

function Empty({ text }: { text: string }) {
  return <EmptyState compact kind="chart" title={text} className="min-h-56" />
}

const xAxis = (
  <XAxis
    dataKey="month"
    tickFormatter={monthLabel}
    tick={tick}
    tickLine={false}
    axisLine={false}
    tickMargin={8}
  />
)

const moneyAxis = (
  <YAxis
    tick={tick}
    tickLine={false}
    axisLine={false}
    width={56}
    tickFormatter={(value: number) => formatCompactCurrency(value)}
  />
)

const countAxis = (
  <YAxis tick={tick} tickLine={false} axisLine={false} width={32} allowDecimals={false} />
)

const moneyTooltip = (
  <ChartTooltip
    content={
      <ChartTooltipContent
        labelFormatter={(_label, payload) => monthLabel(payload[0]?.payload.month)}
        formatter={(value) => (
          <span className="font-mono font-medium tabular-nums">
            {formatCurrency(Number(value))}
          </span>
        )}
      />
    }
  />
)

const countTooltip = (
  <ChartTooltip
    content={
      <ChartTooltipContent
        labelFormatter={(_label, payload) => monthLabel(payload[0]?.payload.month)}
      />
    }
  />
)

export function RevenueChart({ data }: { data: MonthTrend[] }) {
  if (!data.some((row) => row.won_value > 0))
    return <Empty text="No won deals in the last 6 months." />

  const config = {
    won_value: { label: "Won", color: series.emerald.color },
  } satisfies ChartConfig
  return (
    <ChartContainer config={config} className={frame}>
      <AreaChart data={data} margin={{ left: 4, right: 12, top: 8 }}>
        <CartesianGrid vertical={false} />
        {xAxis}
        {moneyAxis}
        {moneyTooltip}
        <Area
          dataKey="won_value"
          type="monotone"
          stroke="var(--color-won_value)"
          strokeWidth={2}
          fill="var(--color-won_value)"
          fillOpacity={0.18}
        />
      </AreaChart>
    </ChartContainer>
  )
}

export function OutcomesChart({ data }: { data: MonthTrend[] }) {
  if (!data.some((row) => row.deals_won + row.deals_lost > 0))
    return <Empty text="No closed deals in the last 6 months." />

  const config = {
    deals_won: { label: "Won", color: series.emerald.color },
    deals_lost: { label: "Lost", color: series.orange.color },
  } satisfies ChartConfig
  return (
    <ChartContainer config={config} className={frame}>
      <BarChart data={data} barGap={2} margin={{ left: 4, right: 4, top: 8 }}>
        <CartesianGrid vertical={false} />
        {xAxis}
        {countAxis}
        {countTooltip}
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="deals_won" fill="var(--color-deals_won)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="deals_lost" fill="var(--color-deals_lost)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  )
}

export function GrowthChart({ data }: { data: MonthTrend[] }) {
  if (!data.some((row) => row.new_contacts + row.new_deals > 0))
    return <Empty text="No new contacts or deals in the last 6 months." />

  const config = {
    new_contacts: { label: "New contacts", color: series.blue.color },
    new_deals: { label: "New deals", color: series.violet.color },
  } satisfies ChartConfig
  return (
    <ChartContainer config={config} className={frame}>
      <LineChart data={data} margin={{ left: 4, right: 12, top: 8 }}>
        <CartesianGrid vertical={false} />
        {xAxis}
        {countAxis}
        {countTooltip}
        <ChartLegend content={<ChartLegendContent />} />
        <Line
          dataKey="new_contacts"
          type="monotone"
          stroke="var(--color-new_contacts)"
          strokeWidth={2}
          dot={{ r: 4 }}
        />
        <Line
          dataKey="new_deals"
          type="monotone"
          stroke="var(--color-new_deals)"
          strokeWidth={2}
          strokeDasharray="6 4"
          dot={{ r: 4 }}
        />
      </LineChart>
    </ChartContainer>
  )
}

export function ForecastChart({ data }: { data: MonthForecast[] }) {
  if (!data.some((row) => row.deal_count > 0))
    return <Empty text="No open deals have an expected close date in the next 6 months." />

  const config = {
    total_value: { label: "Expected", color: series.blue.color },
  } satisfies ChartConfig
  return (
    <ChartContainer config={config} className={frame}>
      <BarChart data={data} margin={{ left: 4, right: 4, top: 8 }}>
        <CartesianGrid vertical={false} />
        {xAxis}
        {moneyAxis}
        {moneyTooltip}
        <Bar dataKey="total_value" fill="var(--color-total_value)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  )
}
