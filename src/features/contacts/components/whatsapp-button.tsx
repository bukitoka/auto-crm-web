"use client"

import { MessageCircle } from "lucide-react"
import { type FormEvent, useState, useTransition } from "react"
import { ComboboxSelect } from "@/components/shared/combobox-select"
import { FormDialog } from "@/components/shared/form-dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { createActivity } from "@/features/activities/actions"
import { listEmailTemplates } from "@/features/emails/actions"
import { type EmailTemplate, fillTemplate } from "@/features/emails/templates"
import { useT } from "@/lib/i18n/client"
import { toE164 } from "@/lib/phone"
import { toastResult } from "@/lib/toast-result"

/** Opens WhatsApp with the message typed in, and logs it on the contact. */
export function WhatsAppButton({
  contactId,
  name,
  phone,
}: {
  contactId: string
  name: string
  phone: string
}) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState("")
  const [templates, setTemplates] = useState<EmailTemplate[]>([])
  const [isPending, startTransition] = useTransition()
  const number = toE164(phone).replace("+", "")
  if (!number) return null

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next) return
    setMessage("")
    startTransition(async () => {
      const result = await listEmailTemplates()
      if (result.ok) setTemplates(result.data)
    })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    // Opened straight from the click, or the browser blocks it as a popup.
    const url = `https://wa.me/${number}?text=${encodeURIComponent(message.trim())}`
    window.open(url, "_blank", "noopener,noreferrer")
    startTransition(async () => {
      const result = await createActivity({
        type: "whatsapp",
        subject: t("WhatsApp message to {name}", { name }).slice(0, 200),
        body: message.trim(),
        occurred_at: "",
        contact_id: contactId,
        deal_id: "",
      })
      if (toastResult(result, "Activity logged")) setOpen(false)
    })
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      trigger={
        <Button variant="outline" size="sm">
          <MessageCircle />
          WhatsApp
        </Button>
      }
      title={t("WhatsApp message to {name}", { name })}
      description={t("WhatsApp opens with this text; you press send there.")}
      formId="whatsapp-form"
      submitLabel={t("Open WhatsApp")}
      isPending={isPending}
      submitDisabled={!message.trim()}
    >
      <form id="whatsapp-form" onSubmit={submit} className="space-y-3">
        {templates.length > 0 ? (
          <ComboboxSelect
            options={templates.map(({ id, name }) => ({ value: id, label: name }))}
            value=""
            onChange={(id) => {
              const template = templates.find((item) => item.id === id)
              if (template) setMessage(fillTemplate(template.body, name))
            }}
            placeholder={t("Start from a template…")}
            aria-label={t("Start from a template…")}
          />
        ) : null}
        <Textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-label={t("Message")}
          placeholder={t("Message")}
          rows={5}
          maxLength={2000}
        />
      </form>
    </FormDialog>
  )
}
