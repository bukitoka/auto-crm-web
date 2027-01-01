"use client"

import { type MouseEvent, useState, useTransition } from "react"
import { StatusMedia } from "@/components/shared/status-media"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { updateUser } from "../actions"

type AdminActiveSwitchProps = { id: string; name: string; isActive: boolean }

/** The switch only asks; the account changes once the super admin confirms. */
export function AdminActiveSwitch({ id, name, isActive }: AdminActiveSwitchProps) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const next = !isActive

  function handleConfirm(event: MouseEvent) {
    event.preventDefault()
    startTransition(async () => {
      const result = await updateUser(id, { is_active: next })
      if (toastResult(result, next ? "Admin activated" : "Admin deactivated")) setOpen(false)
    })
  }

  return (
    <>
      <Switch
        checked={isActive}
        onCheckedChange={() => setOpen(true)}
        aria-label={t("Active: {name}", { name })}
      />
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <StatusMedia tone={next ? "success" : "warning"} />
            <AlertDialogTitle>
              {next ? t("Activate {name}?", { name }) : t("Deactivate {name}?", { name })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {next
                ? t("They can log in and work on their records again.")
                : t(
                    "They can no longer log in. Their records stay and you can reactivate them later.",
                  )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>{t("Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant={next ? "default" : "destructive"}
              onClick={handleConfirm}
              disabled={isPending}
            >
              {isPending ? <Spinner /> : null}
              {next ? t("Activate") : t("Deactivate")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
