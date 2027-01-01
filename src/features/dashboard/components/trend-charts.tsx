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
import { formatCompactCurrency, formatCurrency, formatDateRange } from "@/lib/format"
import type { Locale } from "@/lib/i18n"
import { useT } from "@/lib/i18n/client"
import { series } from "@/lib/series"
import type { MonthForecast, TrendBucket, TrendUnit } from "../types"
import { Delta, type ValueKind } from "./comparison"

/** "2026-10" -> "Oct", or "Oct 2026" with the year */
export const monthLabel = (month: string, locale = "en-US", year = false) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString(locale, {
    month: "short",
    year: year ? "numeric" : undefined,
    timeZone: "UTC",
  })

const tick = { fill: "var(--muted-foreground)" }
const frame = "aspect-auto h-56 w-full"
/** The earlier period's version of a series color. */
const faded = (color: string) => `color-mix(in oklab, ${color} 45%, transparent)`

function Empty({ text }: { text: string }) {
  return <EmptyState compact kind="chart" title={text} className="min-h-56" />
}

const xAxis = (locale: string) => (
  <XAxis
    dataKey="month"
    tickFormatter={(month) => monthLabel(month, locale)}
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

/** "2026-12-17" -> "Dec 17", or "Dec" for a bucket a month long. */
export const bucketLabel = (start: string, unit: TrendUnit, locale = "en-US") =>
  new Date(`${start}T00:00:00Z`).toLocaleDateString(locale, {
    month: "short",
    day: unit === "month" ? undefined : "numeric",
    timeZone: "UTC",
  })

const bucketAxis = (unit: TrendUnit, locale: string) => (
  <XAxis
    dataKey="start"
    tickFormatter={(start) => bucketLabel(start, unit, locale)}
    tick={tick}
    tickLine={false}
    axisLine={false}
    tickMargin={8}
  />
)

/** Each value with its series name; earlier ones also say which dates they are from. */
const tooltip = (
  config: ChartConfig,
  title: (row: Record<string, string>) => string,
  format: (value: number) => string,
  locale: Locale,
) => (
  <ChartTooltip
    content={
      <ChartTooltipContent
        labelFormatter={(_label, payload) => title(payload[0]?.payload)}
        formatter={(value, name, item) => (
          <div className="flex w-full justify-between gap-4">
            <span className="text-muted-foreground">
              {config[String(name)]?.label}
              {String(name).startsWith("previous_") && item.payload.previous_start
                ? ` · ${formatDateRange(
                    { start: item.payload.previous_start, end: item.payload.previous_end },
                    locale,
                  )}`
                : null}
            </span>
            <span className="font-mono font-medium tabular-nums">{format(Number(value))}</span>
          </div>
        )}
      />
    }
  />
)

const legend = <ChartLegend content={<ChartLegendContent className="flex-wrap" />} />

type TrendProps = {
  data: TrendBucket[]
  /** The period before, bucket for bucket beside `data`. */
  previous: TrendBucket[]
  unit: TrendUnit
}

type Metric = Exclude<keyof TrendBucket, "start" | "end">

/** Every bucket beside its earlier one, as `previous_*`. */
const pair = (data: TrendBucket[], previous: TrendBucket[]) =>
  data.map((row, i) => {
    const before = previous[i]
    return {
      ...row,
      previous_start: before?.start,
      previous_end: before?.end,
      previous_won_value: before?.won_value ?? 0,
      previous_deals_won: before?.deals_won ?? 0,
      previous_deals_lost: before?.deals_lost ?? 0,
      previous_new_contacts: before?.new_contacts ?? 0,
      previous_new_deals: before?.new_deals ?? 0,
    }
  })

const bucketTitle = (locale: Locale) => (row: Record<string, string>) =>
  row ? formatDateRange({ start: row.start, end: row.end }, locale) : ""

/** Points stay visible while there are few enough to tell apart. */
const dots = (rows: unknown[]) => (rows.length <= 14 ? { r: 4 } : false)

const total = (rows: TrendBucket[], metric: Metric) =>
  rows.reduce((sum, row) => sum + row[metric], 0)

/** Period totals against the period before, above a chart. */
function Totals({
  data,
  previous,
  metrics,
}: Omit<TrendProps, "unit"> & {
  metrics: { metric: Metric; label: string; kind?: ValueKind; invert?: boolean }[]
}) {
  return (
    <div className="mb-3 space-y-1">
      {metrics.map(({ metric, label, kind = "count", invert }) => (
        <Delta
          key={metric}
          label={`${label}: ${
            kind === "money"
              ? formatCompactCurrency(total(data, metric))
              : String(total(data, metric))
          }`}
          current={total(data, metric)}
          previous={total(previous, metric)}
          kind={kind}
          invert={invert}
        />
      ))}
    </div>
  )
}

export function RevenueChart(props: TrendProps) {
  const t = useT()
  const { data, previous, unit } = props
  if (![...data, ...previous].some((row) => row.won_value > 0))
    return <Empty text={t("No won deals in this period or the one before.")} />

  const config = {
    won_value: { label: t("Won"), color: series.emerald.color },
    previous_won_value: { label: t("Won, previous period"), color: "var(--muted-foreground)" },
  } satisfies ChartConfig
  return (
    <>
      <Totals {...props} metrics={[{ metric: "won_value", label: t("Won"), kind: "money" }]} />
      <ChartContainer config={config} className={frame}>
        <AreaChart data={pair(data, previous)} margin={{ left: 4, right: 12, top: 8 }}>
          <CartesianGrid vertical={false} />
          {bucketAxis(unit, t.locale)}
          {moneyAxis}
          {tooltip(config, bucketTitle(t.locale), formatCurrency, t.locale)}
          {legend}
          <Area
            dataKey="previous_won_value"
            type="monotone"
            stroke="var(--color-previous_won_value)"
            strokeDasharray="5 4"
            fill="none"
          />
          <Area
            dataKey="won_value"
            type="monotone"
            stroke="var(--color-won_value)"
            strokeWidth={2}
            fill="var(--color-won_value)"
            fillOpacity={0.18}
            dot={dots(data)}
          />
        </AreaChart>
      </ChartContainer>
    </>
  )
}

export function OutcomesChart(props: TrendProps) {
  const t = useT()
  const { data, previous, unit } = props
  if (![...data, ...previous].some((row) => row.deals_won + row.deals_lost > 0))
    return <Empty text={t("No closed deals in this period or the one before.")} />

  const config = {
    previous_deals_won: { label: t("Won, previous period"), color: faded(series.emerald.color) },
    deals_won: { label: t("Won"), color: series.emerald.color },
    previous_deals_lost: { label: t("Lost, previous period"), color: faded(series.orange.color) },
    deals_lost: { label: t("Lost"), color: series.orange.color },
  } satisfies ChartConfig
  return (
    <>
      <Totals
        {...props}
        metrics={[
          { metric: "deals_won", label: t("Won") },
          { metric: "deals_lost", label: t("Lost"), invert: true },
        ]}
      />
      <ChartContainer config={config} className={frame}>
        <BarChart data={pair(data, previous)} barGap={1} margin={{ left: 4, right: 4, top: 8 }}>
          <CartesianGrid vertical={false} />
          {bucketAxis(unit, t.locale)}
          {countAxis}
          {tooltip(config, bucketTitle(t.locale), String, t.locale)}
          {legend}
          {Object.keys(config).map((key) => (
            <Bar key={key} dataKey={key} fill={`var(--color-${key})`} radius={[4, 4, 0, 0]} />
          ))}
        </BarChart>
      </ChartContainer>
    </>
  )
}

export function GrowthChart(props: TrendProps) {
  const t = useT()
  const { data, previous, unit } = props
  if (![...data, ...previous].some((row) => row.new_contacts + row.new_deals > 0))
    return <Empty text={t("No new contacts or deals in this period or the one before.")} />

  const config = {
    new_contacts: { label: t("New contacts"), color: series.blue.color },
    new_deals: { label: t("New deals"), color: series.violet.color },
    previous_new_contacts: {
      label: t("Contacts, previous period"),
      color: faded(series.blue.color),
    },
    previous_new_deals: { label: t("Deals, previous period"), color: faded(series.violet.color) },
  } satisfies ChartConfig
  return (
    <>
      <Totals
        {...props}
        metrics={[
          { metric: "new_contacts", label: t("New contacts") },
          { metric: "new_deals", label: t("New deals") },
        ]}
      />
      <ChartContainer config={config} className={frame}>
        <LineChart data={pair(data, previous)} margin={{ left: 4, right: 12, top: 8 }}>
          <CartesianGrid vertical={false} />
          {bucketAxis(unit, t.locale)}
          {countAxis}
          {tooltip(config, bucketTitle(t.locale), String, t.locale)}
          {legend}
          {Object.keys(config).map((key) => (
            <Line
              key={key}
              dataKey={key}
              type="monotone"
              stroke={`var(--color-${key})`}
              strokeWidth={2}
              strokeDasharray={key.startsWith("previous_") ? "5 4" : undefined}
              dot={key.startsWith("previous_") ? false : dots(data)}
            />
          ))}
        </LineChart>
      </ChartContainer>
    </>
  )
}

export function ForecastChart({ data }: { data: MonthForecast[] }) {
  const t = useT()
  if (!data.some((row) => row.deal_count > 0))
    return <Empty text={t("No open deals have an expected close date in the next 6 months.")} />

  const config = {
    total_value: { label: t("Expected"), color: series.blue.color },
  } satisfies ChartConfig
  return (
    <ChartContainer config={config} className={frame}>
      <BarChart data={data} margin={{ left: 4, right: 4, top: 8 }}>
        <CartesianGrid vertical={false} />
        {xAxis(t.locale)}
        {moneyAxis}
        {tooltip(
          config,
          (row) => (row ? monthLabel(row.month, t.locale, true) : ""),
          formatCurrency,
          t.locale,
        )}
        <Bar dataKey="total_value" fill="var(--color-total_value)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  )
}
