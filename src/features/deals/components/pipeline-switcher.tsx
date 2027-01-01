"use client"

import { Pencil, Plus } from "lucide-react"
import { type FormEvent, type ReactNode, useState, useTransition } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { FormDialog } from "@/components/shared/form-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useSearchParamUpdater } from "@/hooks/use-search-param-updater"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { deletePipeline, savePipeline } from "../stage-actions"
import type { Pipeline } from "../types"

function PipelineDialog({ pipeline, trigger }: { pipeline?: Pipeline; trigger: ReactNode }) {
  const t = useT()
  const { setParams } = useSearchParamUpdater()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [isPending, startTransition] = useTransition()

  function submit(event: FormEvent) {
    event.preventDefault()
    startTransition(async () => {
      const result = await savePipeline(pipeline?.id ?? null, name)
      if (!toastResult(result, "Pipeline saved")) return
      setOpen(false)
      if (result.ok && !pipeline) setParams({ pipeline: result.data.id })
    })
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) setName(pipeline?.name ?? "")
        setOpen(next)
      }}
      trigger={trigger}
      title={pipeline ? t("Rename pipeline") : t("New pipeline")}
      description={pipeline ? undefined : t("It starts with the usual stages.")}
      formId="pipeline-form"
      submitLabel={t("Save")}
      isPending={isPending}
      submitDisabled={!name.trim()}
    >
      <form id="pipeline-form" onSubmit={submit}>
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-label={t("Pipeline name")}
          placeholder={t("Pipeline name")}
          maxLength={100}
          autoFocus
        />
      </form>
    </FormDialog>
  )
}

/** Picks which pipeline the page shows; the super admin also manages them here. */
export function PipelineSwitcher({
  pipelines,
  currentId,
  canManage,
}: {
  pipelines: Pipeline[]
  currentId: string
  canManage: boolean
}) {
  const t = useT()
  const { setParams } = useSearchParamUpdater()
  const current = pipelines.find((pipeline) => pipeline.id === currentId)
  if (pipelines.length < 2 && !canManage) return null

  return (
    <div className="flex items-center gap-1">
      {pipelines.length > 1 ? (
        <ComboboxSelect
          options={pipelines.map(({ id, name }) => ({ value: id, label: name }))}
          value={currentId}
          onChange={(id) => id && setParams({ pipeline: id, stage_id: undefined })}
          aria-label={t("Pipeline")}
          className="sm:w-44"
        />
      ) : null}
      {canManage ? (
        <>
          <PipelineDialog
            trigger={
              <Button variant="ghost" size="icon-sm" aria-label={t("New pipeline")}>
                <Plus />
              </Button>
            }
          />
          {current ? (
            <PipelineDialog
              pipeline={current}
              trigger={
                <Button variant="ghost" size="icon-sm" aria-label={t("Rename pipeline")}>
                  <Pencil />
                </Button>
              }
            />
          ) : null}
          {current && pipelines.length > 1 ? (
            <ConfirmDeleteButton
              title={t('Delete "{title}"?', { title: current.name })}
              description={t("Only a pipeline without deals can be deleted.")}
              action={deletePipeline.bind(null, current.id)}
              redirectTo="/deals"
            />
          ) : null}
        </>
      ) : null}
    </div>
  )
}
