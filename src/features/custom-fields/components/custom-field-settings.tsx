"use client"

import { Plus } from "lucide-react"
import { type FormEvent, useState, useTransition } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { createCustomField, deleteCustomField } from "../actions"
import { type CustomField, ENTITIES, type Entity, FIELD_TYPES, type FieldType } from "../types"

export function CustomFieldSettings({ fields }: { fields: CustomField[] }) {
  const t = useT()
  const [entity, setEntity] = useState<Entity>("contact")
  const [type, setType] = useState<FieldType>("text")
  const [label, setLabel] = useState("")
  const [options, setOptions] = useState("")
  const [isPending, startTransition] = useTransition()

  function submit(event: FormEvent) {
    event.preventDefault()
    startTransition(async () => {
      const result = await createCustomField({
        entity,
        type,
        label: label.trim(),
        options: options.split(",").map((o) => o.trim()),
      })
      if (!toastResult(result, "Field added")) return
      setLabel("")
      setOptions("")
    })
  }

  return (
    <div className="space-y-4">
      {ENTITIES.map((group) => {
        const own = fields.filter((field) => field.entity === group.value)
        if (own.length === 0) return null
        return (
          <div key={group.value}>
            <h3 className="text-sm font-semibold">{t(group.label)}</h3>
            <ul className="divide-y">
              {own.map((field) => (
                <li key={field.id} className="flex items-center gap-2 py-1.5">
                  <span className="min-w-0 flex-1 truncate">{field.label}</span>
                  <span className="text-xs text-muted-foreground">
                    {t(FIELD_TYPES.find((item) => item.value === field.type)?.label ?? "")}
                  </span>
                  <ConfirmDeleteButton
                    title={t('Delete "{title}"?', { title: field.label })}
                    description={t("Its values on every record will no longer show.")}
                    action={deleteCustomField.bind(null, field.id)}
                  />
                </li>
              ))}
            </ul>
          </div>
        )
      })}
      <form onSubmit={submit} className="flex flex-wrap gap-2">
        <ComboboxSelect
          options={[...ENTITIES]}
          value={entity}
          onChange={(value) => value && setEntity(value as Entity)}
          aria-label={t("Record")}
          className="w-36"
        />
        <ComboboxSelect
          options={[...FIELD_TYPES]}
          value={type}
          onChange={(value) => value && setType(value as FieldType)}
          aria-label={t("Field type")}
          className="w-32"
        />
        <Input
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          placeholder={t("Field name")}
          aria-label={t("Field name")}
          maxLength={50}
          className="min-w-40 flex-1"
        />
        {type === "select" ? (
          <Input
            value={options}
            onChange={(event) => setOptions(event.target.value)}
            placeholder={t("Options, separated by commas")}
            aria-label={t("Options, separated by commas")}
            className="w-full"
          />
        ) : null}
        <Button type="submit" disabled={isPending || !label.trim()}>
          <Plus />
          {t("Add field")}
        </Button>
      </form>
    </div>
  )
}
