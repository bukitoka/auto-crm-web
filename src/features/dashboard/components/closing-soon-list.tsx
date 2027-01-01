"use client"

import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import type { Deal } from "@/features/deals/types"
import { formatCurrency, formatDate } from "@/lib/format"
import { useT } from "@/lib/i18n/client"

/** Open deals expected to close in the next 30 days, soonest first. */
export function ClosingSoonList({ deals }: { deals: Deal[] }) {
  const t = useT()
  if (deals.length === 0) {
    return (
      <EmptyState
        compact
        kind="deal"
        title={t("No open deals expected to close in the next 30 days.")}
      />
    )
  }

  return (
    <ul className="divide-y">
      {deals.map((deal) => (
        <li key={deal.id} className="flex items-center gap-3 py-2.5">
          <div className="min-w-0 flex-1">
            <Link
              href={`/deals/${deal.id}`}
              className="block truncate text-sm font-medium hover:underline"
            >
              {deal.title}
            </Link>
            <p className="truncate text-xs text-muted-foreground">
              {formatDate(deal.expected_close_date, t.locale)} · {deal.stage.name}
              {deal.owner ? ` · ${deal.owner.full_name}` : null}
            </p>
          </div>
          <span className="text-sm font-medium tabular-nums">
            {formatCurrency(deal.value, deal.currency)}
          </span>
        </li>
      ))}
    </ul>
  )
}
