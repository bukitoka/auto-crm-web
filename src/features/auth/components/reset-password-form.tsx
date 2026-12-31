"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useTransition } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { PasswordStrength } from "@/components/shared/password-strength"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { PasswordInput } from "@/components/ui/password-input"
import { Spinner } from "@/components/ui/spinner"
import { weakPasswordMessage } from "@/lib/password-strength"
import { toastResult } from "@/lib/toast-result"
import { resetPassword } from "../actions"
import { type ResetPasswordValues, resetPasswordSchema } from "../schemas"

export function ResetPasswordForm({ token }: { token: string }) {
  const [isPending, startTransition] = useTransition()
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirm_password: "" },
  })

  const password = useWatch({ control: form.control, name: "password" })

  function onSubmit(values: ResetPasswordValues) {
    startTransition(async () => {
      const weak = await weakPasswordMessage(values.password)
      if (weak) return form.setError("password", { message: weak })
      // On success the action redirects to the login page.
      toastResult(await resetPassword(token, values))
    })
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Choose a new password</h1>
        <p className="text-sm text-muted-foreground">
          At least 8 characters. A few unrelated words work well.
        </p>
      </div>
      <FieldGroup>
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="password">New password</FieldLabel>
              <PasswordInput
                {...field}
                id="password"
                autoComplete="new-password"
                aria-invalid={fieldState.invalid}
              />
              <PasswordStrength password={password} />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />
        <Controller
          name="confirm_password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="confirm_password">Confirm new password</FieldLabel>
              <PasswordInput
                {...field}
                id="confirm_password"
                autoComplete="new-password"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />
        <Field>
          <Button type="submit" disabled={isPending}>
            {isPending ? <Spinner /> : null}
            Save new password
          </Button>
          <FieldDescription className="text-center">
            Link expired? <Link href="/forgot-password">Request a new one</Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
