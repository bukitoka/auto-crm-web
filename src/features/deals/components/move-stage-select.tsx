"use client"

import { useState, useTransition } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { moveDealToStage } from "../actions"
import type { LostReason } from "../lost-reasons"
import type { PipelineStage } from "../types"
import { LostReasonDialog } from "./lost-reason-dialog"

type MoveStageSelectProps = {
  dealId: string
  stageId: string
  stages: PipelineStage[]
  readOnly?: boolean
}

export function MoveStageSelect({
  dealId,
  stageId,
  stages,
  readOnly = false,
}: MoveStageSelectProps) {
  const t = useT()
  const [isPending, startTransition] = useTransition()
  const options = stages.map((stage) => ({ value: stage.id, label: stage.name }))

  const [losingTo, setLosingTo] = useState<string | null>(null)

  function move(nextStageId: string, ...reason: [LostReason | null] | []) {
    const stage = stages.find((s) => s.id === nextStageId)
    startTransition(async () => {
      const result = await moveDealToStage(dealId, nextStageId, ...reason)
      toastResult(result, `Moved to ${stage?.name ?? "stage"}`)
    })
  }

  function handleChange(nextStageId: string) {
    if (!nextStageId || nextStageId === stageId) return
    if (stages.find((s) => s.id === nextStageId)?.is_lost) setLosingTo(nextStageId)
    else move(nextStageId)
  }

  return (
    <>
      <ComboboxSelect
        options={options}
        value={stageId}
        onChange={handleChange}
        aria-label={t("Move to stage")}
        disabled={isPending || readOnly}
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
