"use client"

import { useState, useTransition } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { bulkDeals } from "../actions"
import type { LostReason } from "../lost-reasons"
import type { PipelineStage } from "../types"
import { LostReasonDialog } from "./lost-reason-dialog"

export function DealBulkActions({
  ids,
  stages,
  onDone,
}: {
  ids: string[]
  stages: PipelineStage[]
  onDone: () => void
}) {
  const t = useT()
  const [losingTo, setLosingTo] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function move(stage_id: string, lost_reason?: LostReason | null) {
    startTransition(async () => {
      const result = await bulkDeals(ids, { action: "move", stage_id, lost_reason })
      if (toastResult(result, "Deals moved")) onDone()
    })
  }

  return (
    <>
      <ComboboxSelect
        options={stages.map((stage) => ({ value: stage.id, label: stage.name }))}
        value=""
        onChange={(id) => {
          if (stages.find((stage) => stage.id === id)?.is_lost) setLosingTo(id)
          else if (id) move(id)
        }}
        placeholder="Move to stage…"
        aria-label={t("Move to stage")}
        disabled={isPending}
        className="w-44"
      />
      <ConfirmDeleteButton
        variant="button"
        title={t("Delete {count} deals?", { count: ids.length })}
        action={async () => {
          const result = await bulkDeals(ids, { action: "delete" })
          if (result.ok) onDone()
          return result.ok ? { ok: true, data: undefined } : result
        }}
      />
      <LostReasonDialog
        open={losingTo !== null}
        onCancel={() => setLosingTo(null)}
        onConfirm={(reason) => {
          if (losingTo) move(losingTo, reason)
          setLosingTo(null)
        }}
      />
    </>
  )
}
