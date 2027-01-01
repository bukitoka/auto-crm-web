"use client"

import { Progress } from "@/components/ui/progress"
import { formatCurrency } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import type { SalesTarget } from "../types"

/** This month's wins against each admin's monthly target. */
export function TargetProgress({ targets }: { targets: SalesTarget[] }) {
  const t = useT()
  return (
    <ul className="space-y-4">
      {targets.map(({ user, target, won }) => {
        const percent = Math.round((won / target) * 100)
        return (
          <li key={user.id} className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <span className="truncate font-medium">{user.full_name}</span>
              <span className="text-muted-foreground tabular-nums">
                {t("{won} of {target} ({percent}%)", {
                  won: formatCurrency(won),
                  target: formatCurrency(target),
                  percent,
                })}
              </span>
            </div>
            <Progress
              value={Math.min(percent, 100)}
              aria-label={t("Target progress for {name}", { name: user.full_name })}
              className="h-2"
            />
          </li>
        )
      })}
    </ul>
  )
}
