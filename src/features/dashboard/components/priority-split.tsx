"use client"

import { EmptyState } from "@/components/shared/empty-state"
import { useT } from "@/lib/i18n/client"
import { cn } from "@/lib/utils"
import type { PriorityCount } from "../types"

const priorities = {
  high: { label: "High", fill: "bg-destructive/70" },
  medium: { label: "Medium", fill: "bg-warning/70" },
  low: { label: "Low", fill: "bg-muted-foreground/50" },
} as const

/** Open tasks as one bar split by priority. */
export function PrioritySplit({ data }: { data: PriorityCount[] }) {
  const t = useT()
  const total = data.reduce((sum, row) => sum + row.count, 0)
  if (total === 0) {
    return <EmptyState compact kind="task" title={t("No open tasks.")} className="min-h-52" />
  }

  return (
    <div className="space-y-5">
      <p>
        <span className="text-3xl font-semibold tabular-nums">{total}</span>{" "}
        <span className="text-muted-foreground">{t(total === 1 ? "open task" : "open tasks")}</span>
      </p>
      <div aria-hidden className="flex h-8 gap-0.5 overflow-hidden rounded-full">
        {data
          .filter((row) => row.count > 0)
          .map((row) => (
            <span
              key={row.priority}
              className={cn(priorities[row.priority].fill)}
              style={{ flexGrow: row.count }}
            />
          ))}
      </div>
      <ul className="grid gap-2">
        {data.map((row) => (
          <li key={row.priority} className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn("size-2.5 rounded-full", priorities[row.priority].fill)}
            />
            <span className="flex-1">{t(priorities[row.priority].label)}</span>
            <span className="font-medium tabular-nums">{row.count}</span>
            <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">
              {Math.round((row.count / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
