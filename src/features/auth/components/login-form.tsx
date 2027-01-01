"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTransition } from "react"
import { Controller, useForm } from "react-hook-form"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { Spinner } from "@/components/ui/spinner"
import { PasskeyLoginButton } from "@/features/passkeys/components/passkey-login"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { login } from "../actions"
import { type LoginValues, loginSchema } from "../schemas"

type LoginFormProps = {
  from?: string
  /** The session expired (redirected from /logout). */
  expired?: boolean
}

export function LoginForm({ from, expired }: LoginFormProps) {
  const t = useT()
  const [isPending, startTransition] = useTransition()
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  function onSubmit(values: LoginValues) {
    startTransition(async () => {
      // On success the action redirects; we only get a result back on failure.
      const result = await login(values, from)
      toastResult(result)
    })
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="space-y-2 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">{t("Log in")}</h1>
      </div>
      {expired ? (
        <Alert>
          <AlertDescription>{t("Your session expired. Please log in again.")}</AlertDescription>
        </Alert>
      ) : null}
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">{t("Email")}</FieldLabel>
              <Input
                {...field}
                id="email"
                type="email"
                autoComplete="username"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="password">{t("Password")}</FieldLabel>
              <PasswordInput
                {...field}
                id="password"
                autoComplete="current-password"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
              <FieldDescription>
                {t("Forgot it? Ask your super admin to reset it.")}
              </FieldDescription>
            </Field>
          )}
        />
        <Field>
          <Button type="submit" size="lg" disabled={isPending}>
            {isPending ? <Spinner /> : null}
            {t("Log in")}
          </Button>
          <PasskeyLoginButton from={from} />
          <FieldDescription className="text-center">
            {t("Need an account? Contact your workspace super admin.")}
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
