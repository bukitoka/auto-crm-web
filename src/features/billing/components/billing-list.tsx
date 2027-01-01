"use client"

import { FileDown, ReceiptText } from "lucide-react"
import Link from "next/link"
import { useTransition } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import { enumOptions } from "@/lib/options"
import { toastResult } from "@/lib/toast-result"
import { deleteBillingDocument, invoiceQuote, setBillingStatus } from "../actions"
import { type BillingDocument, STATUSES, type Status } from "../types"

export function BillingList({
  documents,
  readOnly,
}: {
  documents: BillingDocument[]
  readOnly: boolean
}) {
  const t = useT()
  const [isPending, startTransition] = useTransition()
  if (documents.length === 0) {
    return <EmptyState compact kind="deal" title={t("No quotes or invoices yet.")} />
  }

  return (
    <ul className="divide-y">
      {documents.map((document) => (
        <li key={document.id} className="flex flex-wrap items-center gap-2 py-3">
          <div className="min-w-0 flex-1">
            <p className="font-medium">{document.number}</p>
            <p className="text-sm text-muted-foreground tabular-nums">
              {formatCurrency(document.total, document.currency)}
            </p>
          </div>
          <ComboboxSelect
            options={enumOptions(STATUSES[document.kind])}
            value={document.status}
            onChange={(status) => {
              if (!status || status === document.status) return
              startTransition(async () => {
                toastResult(await setBillingStatus(document.id, status as Status), "Saved")
              })
            }}
            aria-label={t("Status of {name}", { name: document.number })}
            disabled={readOnly || isPending}
            className="w-32"
          />
          {!readOnly && document.kind === "quote" && document.status === "accepted" ? (
            <Button
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() =>
                startTransition(async () => {
                  toastResult(await invoiceQuote(document.id), "Invoice created")
                })
              }
            >
              <ReceiptText />
              {t("Create invoice")}
            </Button>
          ) : null}
          <Button asChild variant="ghost" size="icon-sm">
            <Link
              href={`/print/${document.id}`}
              target="_blank"
              aria-label={t("Open {name} as PDF", { name: document.number })}
            >
              <FileDown />
            </Link>
          </Button>
          {!readOnly && document.status === "draft" ? (
            <ConfirmDeleteButton
              title={t('Delete "{title}"?', { title: document.number })}
              action={deleteBillingDocument.bind(null, document.id)}
            />
          ) : null}
        </li>
      ))}
    </ul>
  )
}
