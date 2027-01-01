"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Pencil, Plus } from "lucide-react"
import { type ReactNode, useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { EmptyState } from "@/components/shared/empty-state"
import { FormDialog } from "@/components/shared/form-dialog"
import { TextareaField, TextField } from "@/components/shared/form-fields"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { deleteEmailTemplate, saveEmailTemplate } from "../actions"
import { type EmailTemplateValues, emailTemplateSchema } from "../schemas"
import type { EmailTemplate } from "../templates"

function TemplateDialog({ template, trigger }: { template?: EmailTemplate; trigger: ReactNode }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const values = {
    name: template?.name ?? "",
    subject: template?.subject ?? "",
    body: template?.body ?? "",
  }
  const { control, handleSubmit, reset } = useForm<EmailTemplateValues>({
    resolver: zodResolver(emailTemplateSchema),
    defaultValues: values,
  })
  const formId = `email-template-${template?.id ?? "new"}`

  function onSubmit(next: EmailTemplateValues) {
    startTransition(async () => {
      const result = await saveEmailTemplate(template?.id ?? null, next)
      if (toastResult(result, "Template saved")) setOpen(false)
    })
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (next) reset(values)
        setOpen(next)
      }}
      trigger={trigger}
      title={template ? t("Edit template") : t("New template")}
      description={t("{first_name} and {name} are filled in with the recipient's.")}
      formId={formId}
      submitLabel={t("Save template")}
      isPending={isPending}
    >
      <form id={formId} onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          <TextField control={control} name="name" label={t("Template name")} />
          <TextField control={control} name="subject" label={t("Subject")} />
          <TextareaField control={control} name="body" label={t("Message")} rows={8} />
        </FieldGroup>
      </form>
    </FormDialog>
  )
}

export function EmailTemplates({ templates }: { templates: EmailTemplate[] }) {
  const t = useT()
  return (
    <div className="space-y-4">
      {templates.length > 0 ? (
        <ul className="divide-y">
          {templates.map((template) => (
            <li key={template.id} className="flex items-center gap-2 py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{template.name}</p>
                <p className="truncate text-sm text-muted-foreground">{template.subject}</p>
              </div>
              <TemplateDialog
                template={template}
                trigger={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("Edit {full_name}", { full_name: template.name })}
                  >
                    <Pencil />
                  </Button>
                }
              />
              <ConfirmDeleteButton
                title={t('Delete "{title}"?', { title: template.name })}
                action={deleteEmailTemplate.bind(null, template.id)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState compact kind="activity" title={t("No templates yet.")} />
      )}
      <TemplateDialog
        trigger={
          <Button variant="outline">
            <Plus />
            {t("New template")}
          </Button>
        }
      />
    </div>
  )
}
