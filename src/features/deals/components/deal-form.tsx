"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { DateField, SelectField, TextField } from "@/components/shared/form-fields"
import { FieldGroup } from "@/components/ui/field"
import type { CompanyRef } from "@/features/companies/types"
import type { ContactRef } from "@/features/contacts/types"
import { personName } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import { toOptions } from "@/lib/options"
import { type DealFormValues, dealFormSchema } from "../schemas"
import type { PipelineStage } from "../types"

export type DealFormOptions = {
  stages: PipelineStage[]
  companies: CompanyRef[]
  contacts: ContactRef[]
}

type DealFormProps = DealFormOptions & {
  formId: string
  defaultValues: DealFormValues
  onSubmit: (values: DealFormValues) => void
}

export function DealForm({
  formId,
  defaultValues,
  onSubmit,
  stages,
  companies,
  contacts,
}: DealFormProps) {
  const t = useT()
  const { control, handleSubmit } = useForm<DealFormValues>({
    resolver: zodResolver(dealFormSchema),
    defaultValues,
  })

  return (
    <form id={formId} onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        <TextField
          control={control}
          name="title"
          label={t("Title")}
          className="sm:col-span-2"
          placeholder={t("Acme annual plan")}
          autoFocus
        />
        <TextField
          control={control}
          name="value"
          label={t("Value")}
          inputMode="decimal"
          guard="amount"
        />
        <TextField
          control={control}
          name="currency"
          guard="currency"
          label={t("Currency")}
          maxLength={3}
        />
        <SelectField
          control={control}
          name="stage_id"
          label={t("Stage")}
          options={toOptions(stages, (s) => s.name)}
        />
        <DateField control={control} name="expected_close_date" label={t("Expected close")} />
        <SelectField
          control={control}
          name="contact_id"
          label={t("Contact")}
          options={toOptions(contacts, personName)}
          allowNone
        />
        <SelectField
          control={control}
          name="company_id"
          label={t("Company")}
          options={toOptions(companies, (c) => c.name)}
          allowNone
        />
      </FieldGroup>
    </form>
  )
}
