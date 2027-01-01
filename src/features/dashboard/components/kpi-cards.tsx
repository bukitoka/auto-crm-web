"use client"

import {
  ArrowUpRight,
  HandCoins,
  type LucideIcon,
  Percent,
  Trophy,
  UserRoundPlus,
} from "lucide-react"
import Link from "next/link"
import { formatCompactCurrency, formatCurrency } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import type { SeriesName } from "@/lib/series"
import { cn } from "@/lib/utils"
import type { DashboardSummary } from "../types"

// Calm fills with white text: four cards side by side should neither glare nor look heavy.
const fills = {
  blue: "bg-blue-700 text-white dark:bg-blue-900 dark:text-blue-50",
  emerald: "bg-emerald-700 text-white dark:bg-emerald-900 dark:text-emerald-50",
  violet: "bg-violet-700 text-white dark:bg-violet-900 dark:text-violet-50",
  orange: "bg-orange-700 text-white dark:bg-orange-900 dark:text-orange-50",
} satisfies Partial<Record<SeriesName, string>>

type Kpi = {
  label: string
  value: string
  exactValue?: string
  detail: string
  icon: LucideIcon
  tone: keyof typeof fills
  href: string
}

export function KpiCards({ summary }: { summary: DashboardSummary }) {
  const t = useT()
  const kpis: Kpi[] = [
    {
      label: "Open pipeline",
      value: formatCompactCurrency(summary.open_pipeline_value),
      exactValue: formatCurrency(summary.open_pipeline_value),
      detail: "Value of deals still in play",
      icon: HandCoins,
      tone: "blue",
      href: "/deals",
    },
    {
      label: "Won this month",
      value: formatCompactCurrency(summary.won_this_month_value),
      exactValue: formatCurrency(summary.won_this_month_value),
      detail: t("{won} won · {lost} lost this month", {
        won: summary.deals_won_this_month,
        lost: summary.deals_lost_this_month,
      }),
      icon: Trophy,
      tone: "emerald",
      href: "/deals?view=table",
    },
    {
      label: "Win rate",
      value: summary.win_rate === null ? "No data yet" : `${Math.round(summary.win_rate * 100)}%`,
      detail: "Of closed deals, last 90 days",
      icon: Percent,
      tone: "violet",
      href: "/deals?view=table",
    },
    {
      label: "New leads",
      value: String(summary.new_leads_this_month),
      detail: "Added this month",
      icon: UserRoundPlus,
      tone: "orange",
      href: "/contacts?status=lead",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi) => (
        <Link
          key={kpi.label}
          href={kpi.href}
          className={cn(
            "dashboard-enter rubber [--shine:0.18] group min-w-0 rounded-2xl p-4 transition-[filter,scale] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] sm:p-5",
            fills[kpi.tone],
          )}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10">
              <kpi.icon aria-hidden className="size-4" />
            </span>
            <span className="min-w-0 flex-1 text-sm font-medium">{t(kpi.label)}</span>
            <ArrowUpRight
              aria-hidden
              className="size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
            />
          </div>
          <p
            title={kpi.exactValue}
            className="mt-4 text-2xl font-semibold tracking-tight wrap-break-word tabular-nums sm:text-3xl"
          >
            {kpi.value}
          </p>
          <p className="mt-1.5 text-xs opacity-90">{t(kpi.detail)}</p>
        </Link>
      ))}
    </div>
  )
}
