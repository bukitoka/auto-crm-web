"use client"

import { Bar, BarChart, LabelList, XAxis, YAxis } from "recharts"
import { EmptyState } from "@/components/shared/empty-state"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { useT } from "@/lib/i18n/client"

export function CountBarChart({
  data,
  label,
  color = "var(--chart-1)",
  emptyText = "No data to show yet.",
  previousLabel,
}: {
  /** `fill` colors one bar; bars without it use `color`. `previous` adds an earlier bar. */
  data: { name: string; count: number; previous?: number; fill?: string }[]
  /** Tooltip label for the earlier bars. */
  previousLabel?: string
  /** Tooltip label for the value, e.g. "Contacts". */
  label: string
  color?: string
  emptyText?: string
}) {
  const t = useT()
  const compared = data.some((row) => row.previous !== undefined)
  if (!data.some((row) => row.count > 0 || (row.previous ?? 0) > 0)) {
    return <EmptyState compact kind="chart" title={emptyText} className="min-h-52" />
  }

  const chartConfig = {
    count: { label, color },
    previous: { label: previousLabel, color: "var(--muted-foreground)" },
  } satisfies ChartConfig
  const rows = data.map((row) => ({ ...row, fill: row.fill ?? color }))

  const chart = (
    <ChartContainer
      config={chartConfig}
      className={compared ? "aspect-auto h-64 w-full" : "aspect-auto h-52 w-full"}
    >
      <BarChart data={rows} layout="vertical" margin={{ left: 0, right: 32 }}>
        <XAxis type="number" dataKey="count" hide allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fill: "var(--muted-foreground)" }}
          tickLine={false}
          axisLine={false}
          width={80}
          tickMargin={8}
        />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <Bar
          dataKey="count"
          animationDuration={450}
          radius={[0, 4, 4, 0]}
          barSize={compared ? 14 : 20}
        >
          <LabelList
            dataKey="count"
            position="right"
            offset={8}
            className="fill-foreground tabular-nums"
          />
        </Bar>
        {compared ? (
          <Bar
            dataKey="previous"
            animationDuration={450}
            radius={[0, 4, 4, 0]}
            barSize={6}
            fillOpacity={0.4}
          />
        ) : null}
      </BarChart>
    </ChartContainer>
  )
  if (!compared) return chart
  return (
    <>
      {chart}
      <p className="mt-2 text-xs text-muted-foreground">
        {t("Thin faded bars: {label}", { label: previousLabel ?? "" })}
      </p>
    </>
  )
}
