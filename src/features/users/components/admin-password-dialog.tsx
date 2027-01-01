"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { TriangleAlert } from "lucide-react"
import { type ReactNode, useState, useTransition } from "react"
import { useForm, useWatch } from "react-hook-form"
import { FormDialog } from "@/components/shared/form-dialog"
import { TextField } from "@/components/shared/form-fields"
import { PasswordStrength } from "@/components/shared/password-strength"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { FieldGroup } from "@/components/ui/field"
import { useT } from "@/lib/i18n/client"
import { weakPasswordMessage } from "@/lib/password-strength"
import { toastResult } from "@/lib/toast-result"
import { resetAdminPassword } from "../actions"
import { type AdminPasswordValues, adminPasswordSchema } from "../schemas"
import type { User } from "../types"

export function AdminPasswordDialog({ user, trigger }: { user: User; trigger: ReactNode }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const { control, handleSubmit, reset, setError } = useForm<AdminPasswordValues>({
    resolver: zodResolver(adminPasswordSchema),
    defaultValues: { password: "" },
  })
  const password = useWatch({ control, name: "password" })

  function handleOpenChange(next: boolean) {
    // Never keep a typed password around after the dialog closes.
    reset({ password: "" })
    setOpen(next)
  }

  function onSubmit(values: AdminPasswordValues) {
    startTransition(async () => {
      const weak = await weakPasswordMessage(values.password, [user.email, user.full_name])
      if (weak) return setError("password", { message: weak })
      const result = await resetAdminPassword(user.id, values)
      if (toastResult(result, "Password reset")) handleOpenChange(false)
    })
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      trigger={trigger}
      title={t("Reset password for {full_name}", { full_name: user.full_name })}
      description={t("Share the new password with them directly. They can change it in Settings.")}
      formId={`admin-password-${user.id}`}
      submitLabel={t("Reset password")}
      isPending={isPending}
    >
      <form id={`admin-password-${user.id}`} onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Alert>
            <TriangleAlert />
            <AlertDescription>
              {t("This signs them out everywhere and removes their passkeys.")}
            </AlertDescription>
          </Alert>
          <TextField
            control={control}
            name="password"
            label={t("New password")}
            type="password"
            autoComplete="new-password"
            description={t("At least 8 characters.")}
          />
          <PasswordStrength password={password} about={[user.email, user.full_name]} />
        </FieldGroup>
      </form>
    </FormDialog>
  )
}
