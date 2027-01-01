"use client"

import { useId, useState } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
import { Field, FieldLabel } from "@/components/ui/field"
import { useT } from "@/lib/i18n/client"
import {
  type RecordKind,
  type RecordLinks,
  type RecordOptions,
  recordKinds,
  recordLabels,
  recordLink,
} from "./record-links"

const kinds = recordKinds.map((value) => ({ value, label: recordLabels[value] }))

export function RecordPicker({
  initial,
  options,
  onChange,
}: {
  initial?: RecordLinks
  options: RecordOptions
  /** For forms that hold the links in state; others read the hidden inputs. */
  onChange?: (links: Required<RecordLinks>) => void
}) {
  const t = useT()
  const linked = recordLink(initial ?? {})
  const [kind, setKind] = useState<RecordKind | "">(linked?.kind ?? "")
  const [id, setId] = useState(linked?.id ?? "")
  const labelId = useId()
  const targets = kind ? options[kind] : []

  function select(nextKind: RecordKind | "", nextId: string) {
    setKind(nextKind)
    setId(nextId)
    const linkTo = (key: RecordKind) => (nextKind === key && nextId) || null
    onChange?.({
      contact_id: linkTo("contact"),
      company_id: linkTo("company"),
      deal_id: linkTo("deal"),
    })
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor={`${labelId}-kind`}>{t("Link to a record")}</FieldLabel>
        <ComboboxSelect
          id={`${labelId}-kind`}
          options={kinds}
          value={kind}
          onChange={(value) => select(value as RecordKind | "", "")}
          placeholder={t("No linked record")}
          clearable
        />
      </Field>
      {kind ? (
        <Field>
          <FieldLabel htmlFor={`${labelId}-record`}>{recordLabels[kind]}</FieldLabel>
          <ComboboxSelect
            id={`${labelId}-record`}
            options={
              id && !targets.some((option) => option.value === id)
                ? [{ value: id, label: t("Linked record") }, ...targets]
                : targets
            }
            value={id}
            onChange={(value) => select(kind, value)}
            placeholder={t("Choose a {value0}", { value0: recordLabels[kind].toLowerCase() })}
            clearable
          />
        </Field>
      ) : null}
      {recordKinds.map((key) => (
        <input key={key} type="hidden" name={`${key}_id`} value={kind === key ? id : ""} />
      ))}
    </div>
  )
}
