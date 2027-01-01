"use client"

import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogScrollArea,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { useT } from "@/lib/i18n/client"

type FormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  trigger?: ReactNode
  title: string
  description?: string
  formId: string
  submitLabel: string
  isPending: boolean
  /** Keeps Submit off until the form is ready (the dialog still closes with Cancel). */
  submitDisabled?: boolean
  children: ReactNode
}

export function FormDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  formId,
  submitLabel,
  isPending,
  submitDisabled = false,
  children,
}: FormDialogProps) {
  const t = useT()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <DialogScrollArea>{children}</DialogScrollArea>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" type="button">
              {t("Cancel")}
            </Button>
          </DialogClose>
          <Button type="submit" form={formId} disabled={isPending || submitDisabled}>
            {isPending ? <Spinner /> : null}
            {submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
