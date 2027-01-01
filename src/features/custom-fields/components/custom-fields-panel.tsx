"use client"

import { Pencil } from "lucide-react"
import { type FormEvent, useState, useTransition } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
import { FormDialog } from "@/components/shared/form-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { saveCustomValues } from "../actions"
import type { Entity, RecordFields } from "../types"

export function CustomFieldsPanel({
  entity,
  recordId,
  readOnly,
  fields,
  values,
}: RecordFields & { entity: Entity; recordId: string; readOnly: boolean }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(values)
  const [isPending, startTransition] = useTransition()
  const set = (id: string, value: string) => setDraft((old) => ({ ...old, [id]: value }))

  function submit(event: FormEvent) {
    event.preventDefault()
    startTransition(async () => {
      // Send every field, so a cleared one is removed.
      const all = Object.fromEntries(fields.map(({ id }) => [id, draft[id] ?? ""]))
      const result = await saveCustomValues(entity, recordId, all)
      if (toastResult(result, "Saved")) setOpen(false)
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>{t("More details")}</h2>
        </CardTitle>
        {readOnly ? null : (
          <CardAction>
            <FormDialog
              open={open}
              onOpenChange={(next) => {
                if (next) setDraft(values)
                setOpen(next)
              }}
              trigger={
                <Button variant="ghost" size="icon-sm" aria-label={t("Edit more details")}>
                  <Pencil />
                </Button>
              }
              title={t("More details")}
              formId="custom-fields-form"
              submitLabel={t("Save changes")}
              isPending={isPending}
            >
              <form id="custom-fields-form" onSubmit={submit} className="space-y-4">
                {fields.map((field) => (
                  <div key={field.id} className="space-y-1.5">
                    <Label htmlFor={`custom-${field.id}`}>{field.label}</Label>
                    {field.type === "select" ? (
                      <ComboboxSelect
                        id={`custom-${field.id}`}
                        options={field.options.map((o) => ({ value: o, label: o }))}
                        value={draft[field.id] ?? ""}
                        onChange={(value) => set(field.id, value)}
                        clearable
                      />
                    ) : (
                      <Input
                        id={`custom-${field.id}`}
                        type={field.type === "date" ? "date" : "text"}
                        inputMode={field.type === "number" ? "decimal" : undefined}
                        value={draft[field.id] ?? ""}
                        onChange={(event) => set(field.id, event.target.value)}
                        maxLength={500}
                      />
                    )}
                  </div>
                ))}
              </form>
            </FormDialog>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {fields.map((field) => (
          <div key={field.id} className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted-foreground">{field.label}</span>
            <span className="min-w-0 truncate text-right font-medium">
              {values[field.id] ?? t("Not set")}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
