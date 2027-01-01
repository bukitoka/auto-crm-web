"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Plus } from "lucide-react"
import { useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { type StageFormValues, stageFormSchema } from "../schemas"
import { createStage } from "../stage-actions"

type AddStageFormProps = {
  autoFocus?: boolean
  onAdded?: () => void
  /** Which pipeline gets the stage; the first one by default. */
  pipelineId?: string
}

/** Name-only quick add; the stage is open, 0% and placed before Won/Lost. */
export function AddStageForm({ autoFocus, onAdded, pipelineId }: AddStageFormProps) {
  const t = useT()
  const [isPending, startTransition] = useTransition()
  const form = useForm<StageFormValues>({
    resolver: zodResolver(stageFormSchema),
    defaultValues: { name: "", probability: 0, is_won: false, is_lost: false },
  })
  const name = form.watch("name")
  const error = form.formState.errors.name

  const add = form.handleSubmit((values) =>
    startTransition(async () => {
      const result = await createStage(values, ...(pipelineId ? [pipelineId] : []))
      if (!toastResult(result, `Added “${result.ok ? result.data.name : values.name}”`)) return
      form.reset()
      onAdded?.()
    }),
  )

  return (
    <form onSubmit={add} className="flex flex-wrap gap-2">
      <Input
        {...form.register("name")}
        className="flex-1"
        aria-invalid={!!error}
        placeholder={t("New stage name")}
        aria-label={t("New stage name")}
        maxLength={100}
        autoFocus={autoFocus}
        disabled={isPending}
      />
      <Button type="submit" disabled={isPending || !name.trim()}>
        {isPending ? <Spinner /> : <Plus />}
        {t("Add")}
      </Button>
      <FieldError className="w-full" errors={[error]} />
    </form>
  )
}

export function AddStageLane({ pipelineId }: { pipelineId?: string }) {
  const t = useT()
  const [isAdding, setIsAdding] = useState(false)

  return (
    <section
      aria-label={t("Add stage")}
      data-no-pan
      className="flex w-80 shrink-0 cursor-default flex-col gap-3 rounded-lg border border-dashed bg-card/40 p-3 transition-colors hover:border-primary"
    >
      {isAdding ? (
        <>
          <AddStageForm autoFocus pipelineId={pipelineId} onAdded={() => setIsAdding(false)} />
          <div className="flex items-center justify-between gap-2 px-1">
            <p className="text-xs text-muted-foreground">{t("Added before Won and Lost.")}</p>
            <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>
              {t("Cancel")}
            </Button>
          </div>
        </>
      ) : (
        <Button variant="ghost" className="text-muted-foreground" onClick={() => setIsAdding(true)}>
          <Plus />
          {t("Add stage")}
        </Button>
      )}
    </section>
  )
}
