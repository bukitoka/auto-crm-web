"use client"

import { Copy, KeyRound } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useT } from "@/lib/i18n/client"

type WebhookSecretDialogProps = {
  secret: string | null
  onClose: () => void
}

/** Shown once right after a subscription is created. */
export function WebhookSecretDialog({ secret, onClose }: WebhookSecretDialogProps) {
  const t = useT()
  async function copy() {
    if (!secret) return
    await navigator.clipboard.writeText(secret)
    toast.success(t("Secret copied"))
  }

  return (
    <Dialog open={secret !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="size-4" /> {t("Signing secret")}
          </DialogTitle>
          <DialogDescription>
            {t("Use it in n8n to verify the")} <code>{t("X-AutoCRM-Signature")}</code>{" "}
            {t("header (HMAC-SHA256 of the raw body).")}
          </DialogDescription>
        </DialogHeader>
        <Alert>
          <AlertTitle>{t("Copy it now")}</AlertTitle>
          <AlertDescription>{t("For security, this secret is only shown once.")}</AlertDescription>
        </Alert>
        <code className="block rounded-md border bg-muted px-3 py-2 font-mono text-sm break-all">
          {secret}
        </code>
        <DialogFooter>
          <Button variant="outline" onClick={copy}>
            <Copy />
            {t("Copy")}
          </Button>
          <Button onClick={onClose}>{t("Done")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
