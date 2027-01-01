"use client"

import { X } from "lucide-react"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { useT } from "@/lib/i18n/client"

/** What can be done with the ticked rows; hidden while nothing is ticked. */
export function BulkBar({
  count,
  onClear,
  children,
}: {
  count: number
  onClear: () => void
  children: ReactNode
}) {
  const t = useT()
  if (count === 0) return null
  return (
    <div
      role="toolbar"
      aria-label={t("Bulk actions")}
      className="flex flex-wrap items-center gap-2 border-b bg-muted/50 px-3 py-2"
    >
      <p className="mr-auto text-sm font-medium">{t("{count} selected", { count })}</p>
      {children}
      <Button variant="ghost" size="icon-sm" aria-label={t("Clear selection")} onClick={onClear}>
        <X />
      </Button>
    </div>
  )
}
