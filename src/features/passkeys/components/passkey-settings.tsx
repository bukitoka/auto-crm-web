"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Fingerprint, Plus } from "lucide-react"
import { useId, useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { EmptyState } from "@/components/shared/empty-state"
import { FormDialog } from "@/components/shared/form-dialog"
import { TextField } from "@/components/shared/form-fields"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"
import { formatDate } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { finishPasskeyRegistration, removePasskey, startPasskeyRegistration } from "../actions"
import { createPasskey, passkeyErrorMessage, passkeysSupported } from "../browser"
import { type PasskeyValues, passkeySchema } from "../schemas"
import type { Passkey } from "../types"

const empty: PasskeyValues = { name: "", current_password: "" }

export function PasskeySettings({ passkeys }: { passkeys: Passkey[] }) {
  const t = useT()
  return (
    <div className="space-y-4">
      {passkeys.length ? (
        <ul className="divide-y">
          {passkeys.map((passkey) => (
            <li key={passkey.id} className="flex items-center gap-3 py-2">
              <Fingerprint aria-hidden className="size-5 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{passkey.name}</p>
                <p className="text-xs text-muted-foreground">
                  {t("Added")} {formatDate(passkey.created_at, t.locale)}
                  {passkey.last_used_at
                    ? t(", last used {value0}", {
                        value0: formatDate(passkey.last_used_at, t.locale),
                      })
                    : ""}
                </p>
              </div>
              <ConfirmDeleteButton
                action={removePasskey.bind(null, passkey.id)}
                title={t("Remove {name}?", { name: passkey.name })}
                description={t("You will no longer be able to sign in with it.")}
                confirmLabel={t("Remove")}
                successMessage={t("Passkey removed")}
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState compact kind="passkey" title={t("No passkeys yet")} />
      )}
      <AddPasskey />
    </div>
  )
}

function AddPasskey() {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const id = useId()
  const form = useForm<PasskeyValues>({
    resolver: zodResolver(passkeySchema),
    defaultValues: empty,
  })

  const add = form.handleSubmit((values) =>
    startTransition(async () => {
      if (!passkeysSupported()) {
        toastResult({ ok: false, error: "This browser does not support passkeys" })
        return
      }
      const options = await startPasskeyRegistration(values)
      if (!options.ok) {
        toastResult(options)
        return
      }
      let credential: unknown
      try {
        credential = await createPasskey(options.data)
      } catch (error) {
        const message = passkeyErrorMessage(error)
        if (message) toastResult({ ok: false, error: message })
        return
      }
      const result = await finishPasskeyRegistration(values.name, credential)
      if (!toastResult(result, "Passkey added")) return
      form.reset(empty)
      setOpen(false)
    }),
  )

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) form.reset(empty)
      }}
      trigger={
        <Button variant="outline">
          <Plus aria-hidden /> {t("Add passkey")}
        </Button>
      }
      title={t("Add a passkey")}
      description={t("Sign in with your fingerprint, face or screen lock instead of a password.")}
      formId={id}
      submitLabel={t("Continue")}
      isPending={isPending}
    >
      <form id={id} onSubmit={add}>
        <FieldGroup>
          <TextField
            control={form.control}
            name="name"
            label={t("Name")}
            placeholder={t("Work laptop")}
            maxLength={50}
            autoComplete="off"
          />
          <TextField
            control={form.control}
            name="current_password"
            label={t("Current password")}
            type="password"
            autoComplete="current-password"
            maxLength={128}
          />
        </FieldGroup>
      </form>
    </FormDialog>
  )
}
