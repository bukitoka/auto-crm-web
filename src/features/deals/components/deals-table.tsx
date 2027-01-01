"use client"

import Link from "next/link"
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { EmptyState } from "@/components/shared/empty-state"
import { SortableHeader } from "@/components/shared/sortable-header"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCurrency, formatDate, formatDateTime, personName } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import { deleteDeal } from "../actions"
import type { Deal } from "../types"
import { DealStageBadge } from "./deal-stage-badge"

export function DealsTable({ deals, readOnly = false }: { deals: Deal[]; readOnly?: boolean }) {
  const t = useT()
  if (deals.length === 0) {
    return (
      <EmptyState
        kind="deal"
        title={t("No deals found")}
        description={
          readOnly
            ? t("No admin has added deals yet.")
            : t("Add a deal to start tracking your pipeline.")
        }
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <SortableHeader field="title">{t("Deal")}</SortableHeader>
            <SortableHeader field="value" className="text-right">
              {t("Value")}
            </SortableHeader>
            <SortableHeader field="stage">{t("Stage")}</SortableHeader>
            <TableHead className="hidden md:table-cell">{t("Contact / company")}</TableHead>
            <SortableHeader field="expected_close_date" className="hidden lg:table-cell">
              {t("Expected close")}
            </SortableHeader>
            <TableHead className="hidden lg:table-cell">{t("Owner")}</TableHead>
            <SortableHeader field="created_at" firstOrder="desc" className="hidden xl:table-cell">
              {t("Added")}
            </SortableHeader>
            {readOnly ? null : (
              <TableHead className="w-12">
                <span className="sr-only">{t("Actions")}</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {deals.map((deal) => (
            <TableRow key={deal.id}>
              <TableCell>
                <Link href={`/deals/${deal.id}`} className="font-medium hover:underline">
                  {deal.title}
                </Link>
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCurrency(deal.value, deal.currency)}
              </TableCell>
              <TableCell>
                <DealStageBadge stage={deal.stage} />
              </TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">
                {[deal.contact ? personName(deal.contact) : null, deal.company?.name]
                  .filter(Boolean)
                  .join(" · ") || t("Not set")}
              </TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">
                {formatDate(deal.expected_close_date, t.locale)}
              </TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">
                {deal.owner?.full_name ?? t("Not set")}
              </TableCell>
              <TableCell className="hidden text-muted-foreground xl:table-cell">
                <time dateTime={deal.created_at} title={formatDateTime(deal.created_at, t.locale)}>
                  {formatDate(deal.created_at, t.locale)}
                </time>
              </TableCell>
              {readOnly ? null : (
                <TableCell>
                  <ConfirmDeleteButton
                    title={t('Delete "{title}"?', { title: deal.title })}
                    action={deleteDeal.bind(null, deal.id)}
                  />
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
