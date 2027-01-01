"use client"

import { CircleX } from "lucide-react"
import { useState } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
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
import { useT } from "@/lib/i18n/client"
import { LOST_REASONS, type LostReason } from "../lost-reasons"

/** Asked before a deal moves to a lost stage. The reason is optional; cancelling keeps the deal. */
export function LostReasonDialog({
  open,
  onCancel,
  onConfirm,
}: {
  open: boolean
  onCancel: () => void
  onConfirm: (reason: LostReason | null) => void
}) {
  const t = useT()
  const [reason, setReason] = useState("")

  function close(confirmed: boolean) {
    if (confirmed) onConfirm((reason || null) as LostReason | null)
    else onCancel()
    setReason("")
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && close(false)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <StatusMedia tone="warning" icon={CircleX} />
          <AlertDialogTitle>{t("Why was this deal lost?")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("It helps you spot patterns on Insights. You can leave it empty.")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ComboboxSelect
          options={[...LOST_REASONS]}
          value={reason}
          onChange={setReason}
          placeholder="Pick a reason"
          aria-label={t("Lost reason")}
          clearable
        />
        <AlertDialogFooter>
          <AlertDialogCancel>{t("Cancel")}</AlertDialogCancel>
          <AlertDialogAction onClick={() => close(true)}>{t("Mark as lost")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
