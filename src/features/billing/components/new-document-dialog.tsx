"use client"

import { Plus, Trash2 } from "lucide-react"
import { type FormEvent, useState, useTransition } from "react"
import { FormDialog } from "@/components/shared/form-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { createBillingDocument } from "../actions"
import type { Kind } from "../types"

let nextKey = 0
const line = (description = "", unit_price = "") => ({
  key: nextKey++,
  description,
  quantity: "1",
  unit_price,
})

export function NewDocumentDialog({
  kind,
  dealId,
  dealTitle,
  dealValue,
}: {
  kind: Kind
  dealId: string
  dealTitle: string
  dealValue: number
}) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([line()])
  const [tax, setTax] = useState("0")
  const [due, setDue] = useState("")
  const [notes, setNotes] = useState("")
  const [isPending, startTransition] = useTransition()
  const title = kind === "quote" ? t("New quote") : t("New invoice")
  const formId = `new-${kind}`

  function handleOpenChange(next: boolean) {
    // Start from the deal itself: one line for its whole value.
    if (next) {
      setItems([line(dealTitle, dealValue ? String(dealValue) : "")])
      setTax("0")
      setDue("")
      setNotes("")
    }
    setOpen(next)
  }

  const edit = (key: number, field: "description" | "quantity" | "unit_price", value: string) =>
    setItems((rows) => rows.map((row) => (row.key === key ? { ...row, [field]: value } : row)))

  function submit(event: FormEvent) {
    event.preventDefault()
    startTransition(async () => {
      const result = await createBillingDocument({
        kind,
        deal_id: dealId,
        items: items.map(({ key, ...item }) => item),
        tax_percent: tax || "0",
        due_on: due || null,
        notes: notes.trim() || null,
      })
      if (toastResult(result, "Saved")) setOpen(false)
    })
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      trigger={
        <Button variant="outline" size="sm">
          <Plus />
          {title}
        </Button>
      }
      title={title}
      formId={formId}
      submitLabel={t("Save")}
      isPending={isPending}
      submitDisabled={items.some((i) => !i.description.trim() || !i.quantity || !i.unit_price)}
    >
      <form id={formId} onSubmit={submit} className="space-y-4">
        {items.map((item) => (
          <div key={item.key} className="flex flex-wrap gap-2">
            <Input
              value={item.description}
              onChange={(e) => edit(item.key, "description", e.target.value)}
              aria-label={t("Description")}
              placeholder={t("Description")}
              maxLength={200}
              className="min-w-full flex-1 sm:min-w-40"
            />
            <Input
              value={item.quantity}
              onChange={(e) => edit(item.key, "quantity", e.target.value)}
              aria-label={t("Quantity")}
              inputMode="decimal"
              className="w-20"
            />
            <Input
              value={item.unit_price}
              onChange={(e) => edit(item.key, "unit_price", e.target.value)}
              aria-label={t("Unit price")}
              placeholder={t("Unit price")}
              inputMode="decimal"
              className="w-32"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("Remove line")}
              disabled={items.length === 1}
              onClick={() => setItems((rows) => rows.filter((row) => row.key !== item.key))}
            >
              <Trash2 />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setItems((rows) => [...rows, line()])}
        >
          <Plus />
          {t("Add line")}
        </Button>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={`${formId}-tax`}>{t("Tax (%)")}</Label>
            <Input
              id={`${formId}-tax`}
              value={tax}
              onChange={(e) => setTax(e.target.value)}
              inputMode="decimal"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${formId}-due`}>
              {kind === "quote" ? t("Valid until") : t("Due date")}
            </Label>
            <Input
              id={`${formId}-due`}
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${formId}-notes`}>{t("Notes")}</Label>
          <Textarea
            id={`${formId}-notes`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </div>
      </form>
    </FormDialog>
  )
}
