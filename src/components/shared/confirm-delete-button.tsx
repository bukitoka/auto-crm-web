"use client"

import { Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { type MouseEvent, useState, useTransition } from "react"
import { StatusMedia, type StatusTone } from "@/components/shared/status-media"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import type { ActionResult } from "@/lib/action-result"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"

type ConfirmDeleteButtonProps = {
  /** A Server Action with its arguments already bound, e.g. `deleteContact.bind(null, id)`. */
  action: () => Promise<ActionResult>
  title: string
  description?: string
  redirectTo?: string
  variant?: "icon" | "button"
  triggerLabel?: string
  confirmLabel?: string
  successMessage?: string
  /** What confirming does: deletes by default. Pass "warning" for other risky changes. */
  tone?: StatusTone
}

export function ConfirmDeleteButton({
  action,
  title,
  description = "This cannot be undone.",
  redirectTo,
  variant = "icon",
  triggerLabel = "Delete",
  confirmLabel = "Delete",
  successMessage = "Deleted",
  tone = "destructive",
}: ConfirmDeleteButtonProps) {
  const t = useT()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleConfirm(event: MouseEvent) {
    event.preventDefault() // keep the dialog open while the action runs
    startTransition(async () => {
      const result = await action()
      if (!toastResult(result, successMessage)) return
      setOpen(false)
      if (redirectTo) router.push(redirectTo)
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        {variant === "icon" ? (
          <Button variant="ghost" size="icon-sm" aria-label={t(title)}>
            <Trash2 />
          </Button>
        ) : (
          <Button variant="destructive">
            {triggerLabel === "Delete" ? <Trash2 /> : null}
            {t(triggerLabel)}
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <StatusMedia tone={tone} />
          <AlertDialogTitle>{t(title)}</AlertDialogTitle>
          <AlertDialogDescription>{t(description)}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>{t("Cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handleConfirm} disabled={isPending}>
            {isPending ? <Spinner /> : null}
            {t(confirmLabel)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
