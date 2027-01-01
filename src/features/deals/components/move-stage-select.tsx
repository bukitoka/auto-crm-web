"use client"

import { useTransition } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { moveDealToStage } from "../actions"
import type { PipelineStage } from "../types"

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

  function handleChange(nextStageId: string) {
    if (!nextStageId || nextStageId === stageId) return
    const stage = stages.find((s) => s.id === nextStageId)
    startTransition(async () => {
      const result = await moveDealToStage(dealId, nextStageId)
      toastResult(result, `Moved to ${stage?.name ?? "stage"}`)
    })
  }

  return (
    <ComboboxSelect
      options={options}
      value={stageId}
      onChange={handleChange}
      aria-label={t("Move to stage")}
      disabled={isPending || readOnly}
    />
  )
}
