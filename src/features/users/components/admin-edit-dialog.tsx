"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { type ReactNode, useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { FormDialog } from "@/components/shared/form-dialog"
import { TextField } from "@/components/shared/form-fields"
import { FieldGroup } from "@/components/ui/field"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { updateAdmin } from "../actions"
import { type AdminEditValues, adminEditSchema } from "../schemas"
import type { User } from "../types"

function valuesOf(user: User): AdminEditValues {
  return {
    full_name: user.full_name,
    email: user.email,
    monthly_target: user.monthly_target ? String(user.monthly_target) : "",
  }
}

export function AdminEditDialog({ user, trigger }: { user: User; trigger: ReactNode }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const { control, handleSubmit, reset } = useForm<AdminEditValues>({
    resolver: zodResolver(adminEditSchema),
    defaultValues: valuesOf(user),
  })

  function handleOpenChange(next: boolean) {
    // Start from the saved values each time, so a cancelled edit does not linger.
    if (next) reset(valuesOf(user))
    setOpen(next)
  }

  function onSubmit(values: AdminEditValues) {
    startTransition(async () => {
      const result = await updateAdmin(user.id, values)
      if (toastResult(result, "Admin updated")) setOpen(false)
    })
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      trigger={trigger}
      title={t("Edit {full_name}", { full_name: user.full_name })}
      description={t("Changing the email changes the address they log in with.")}
      formId={`admin-edit-${user.id}`}
      submitLabel={t("Save changes")}
      isPending={isPending}
    >
      <form id={`admin-edit-${user.id}`} onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <TextField
            control={control}
            name="full_name"
            guard="name"
            label={t("Full name")}
            autoComplete="off"
          />
          <TextField
            control={control}
            name="email"
            label={t("Email")}
            type="email"
            autoComplete="off"
          />
          <TextField
            control={control}
            name="monthly_target"
            label={t("Monthly sales target")}
            description={t("Value to win each month. Leave empty for no target.")}
            inputMode="decimal"
            guard="amount"
          />
        </FieldGroup>
      </form>
    </FormDialog>
  )
}
