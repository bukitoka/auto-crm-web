"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTransition } from "react"
import { useForm, useWatch } from "react-hook-form"
import { TextField } from "@/components/shared/form-fields"
import { PasswordStrength } from "@/components/shared/password-strength"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { changeMyPassword, updateMyProfile } from "@/features/users/actions"
import {
  type PasswordChangeValues,
  type ProfileValues,
  passwordChangeSchema,
  profileSchema,
} from "@/features/users/schemas"
import { useT } from "@/lib/i18n/client"
import { weakPasswordMessage } from "@/lib/password-strength"
import { toastResult } from "@/lib/toast-result"

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const t = useT()
  const [pending, startTransition] = useTransition()
  const { control, handleSubmit } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { full_name: name },
  })

  function onSubmit(values: ProfileValues) {
    startTransition(async () => {
      toastResult(await updateMyProfile(values), "Name updated")
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup className="gap-4">
        <TextField
          control={control}
          name="full_name"
          guard="name"
          label={t("Full name")}
          autoComplete="name"
          maxLength={200}
        />
        <Field>
          <FieldLabel htmlFor="account-email">{t("Sign-in email")}</FieldLabel>
          <Input id="account-email" type="email" value={email} readOnly />
          <FieldDescription>
            {t("Contact your workspace super admin to change your sign-in email.")}
          </FieldDescription>
        </Field>
        <Button type="submit" disabled={pending} className="self-start">
          {pending && <Spinner />}
          {t("Save name")}
        </Button>
      </FieldGroup>
    </form>
  )
}

export function PasswordForm() {
  const t = useT()
  const [pending, startTransition] = useTransition()
  const { control, handleSubmit, reset, setError } = useForm<PasswordChangeValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { current_password: "", password: "", confirmation: "" },
  })

  const password = useWatch({ control, name: "password" })

  function onSubmit(values: PasswordChangeValues) {
    startTransition(async () => {
      const weak = await weakPasswordMessage(values.password)
      if (weak) return setError("password", { message: weak })
      const result = await changeMyPassword(values)
      if (result.ok) reset()
      toastResult(result, "Password changed")
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup className="gap-4">
        <TextField
          control={control}
          name="current_password"
          label={t("Current password")}
          type="password"
          autoComplete="current-password"
          maxLength={128}
        />
        <TextField
          control={control}
          name="password"
          label={t("New password")}
          description={t("At least 8 characters. A few unrelated words work well.")}
          type="password"
          autoComplete="new-password"
          maxLength={128}
        />
        <PasswordStrength password={password} />
        <TextField
          control={control}
          name="confirmation"
          label={t("Confirm new password")}
          type="password"
          autoComplete="new-password"
          maxLength={128}
        />
        <Button type="submit" disabled={pending} className="self-start">
          {pending && <Spinner />}
          {t("Change password")}
        </Button>
      </FieldGroup>
    </form>
  )
}
