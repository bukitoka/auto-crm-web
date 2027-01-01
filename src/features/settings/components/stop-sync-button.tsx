"use client"

import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { useT } from "@/lib/i18n/client"
import { stopSync } from "../sync-actions"

export function StopSyncButton({
  provider,
  name,
}: {
  provider: "google" | "microsoft"
  name: string
}) {
  const t = useT()
  return (
    <ConfirmDeleteButton
      title={t("Stop syncing {name}?", { name })}
      description={t("What was already imported stays.")}
      action={stopSync.bind(null, provider)}
      variant="button"
      tone="warning"
      triggerLabel="Stop"
      confirmLabel="Stop"
      successMessage="Sync stopped"
    />
  )
}
