"use client"

import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { formatCurrency } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import type { Deal } from "../types"
import { DealStageBadge } from "./deal-stage-badge"

export function DealList({ deals }: { deals: Deal[] }) {
  const t = useT()
  if (deals.length === 0) {
    return <EmptyState compact kind="deal" title={t("No deals yet.")} />
  }

  return (
    <ul className="divide-y">
      {deals.map((deal) => (
        <li key={deal.id} className="flex items-center justify-between gap-3 py-2.5">
          <div className="min-w-0">
            <Link
              href={`/deals/${deal.id}`}
              className="block truncate text-sm font-medium hover:underline"
            >
              {deal.title}
            </Link>
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatCurrency(deal.value, deal.currency)}
            </span>
          </div>
          <DealStageBadge stage={deal.stage} />
        </li>
      ))}
    </ul>
  )
}
