"use client"

import { Pie, PieChart } from "recharts"
import { EmptyState } from "@/components/shared/empty-state"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

/** Parts of a whole: the total in the middle, every part named with its count beside it. */
export function DonutChart({
  data,
  label,
  emptyText,
}: {
  data: { name: string; count: number; fill: string }[]
  /** What is being counted, e.g. "Contacts". */
  label: string
  emptyText: string
}) {
  const total = data.reduce((sum, row) => sum + row.count, 0)
  if (total === 0) {
    return <EmptyState compact kind="chart" title={emptyText} className="min-h-52" />
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <div className="relative size-48">
        <ChartContainer config={{ count: { label } }} className="size-48">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="name" />} />
            <Pie
              data={data.filter((row) => row.count > 0)}
              dataKey="count"
              nameKey="name"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={2}
              cornerRadius={4}
              strokeWidth={0}
            />
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums">{total}</span>
          <span className="text-xs text-muted-foreground">{label}</span>
        </div>
      </div>
      <ul className="grid min-w-40 flex-1 gap-2 text-sm">
        {data.map((row) => (
          <li key={row.name} className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 rounded-full" style={{ background: row.fill }} />
            <span className="flex-1">{row.name}</span>
            <span className="font-medium tabular-nums">{row.count}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
