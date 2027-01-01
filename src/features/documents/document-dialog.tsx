"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Pencil, Upload } from "lucide-react"
import { useId, useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { FormDialog } from "@/components/shared/form-dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { RecordLinks, RecordOptions } from "@/features/workspace/record-links"
import { RecordPicker } from "@/features/workspace/record-picker"
import { DOCUMENT_ACCEPT, IMAGE_ACCEPT } from "@/lib/constants"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { saveDocument } from "./mutations"
import { documentSchema } from "./schemas"
import type { SavedDocument } from "./types"

export function DocumentDialog({
  document,
  initial,
  options,
}: {
  document?: SavedDocument
  initial?: RecordLinks
  options: RecordOptions
}) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()
  const id = useId()

  const fields = useForm({
    resolver: zodResolver(documentSchema),
    values: { notes: document?.notes ?? "" },
  })
  const error = fields.formState.errors.notes

  // The file input and record picker stay native: their values are read from the form.
  const submit = fields.handleSubmit((_, event) => {
    const form = new FormData(event?.target as HTMLFormElement)
    startTransition(async () => {
      if (
        toastResult(
          await saveDocument(document?.id ?? null, form),
          document ? "Document updated" : "Document uploaded",
        )
      )
        setOpen(false)
    })
  })

  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      title={document ? t("Edit document details") : t("Upload document")}
      description={document?.filename}
      formId={id}
      isPending={pending}
      submitLabel={document ? t("Save changes") : t("Upload")}
      trigger={
        document ? (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("Edit {filename}", { filename: document.filename })}
          >
            <Pencil />
          </Button>
        ) : (
          <Button>
            <Upload /> {t("Upload document")}
          </Button>
        )
      }
    >
      <form id={id} onSubmit={submit}>
        <FieldGroup>
          {document ? null : (
            <Field>
              <FieldLabel htmlFor={`${id}-file`}>{t("File")}</FieldLabel>
              <Input
                id={`${id}-file`}
                name="file"
                type="file"
                accept={`${IMAGE_ACCEPT},${DOCUMENT_ACCEPT}`}
                aria-describedby={`${id}-help`}
                required
                className="cursor-pointer truncate py-1 pr-3 pl-1 file:mr-2 file:h-8 file:rounded-full file:bg-secondary file:px-3 file:text-secondary-foreground"
              />
              <FieldDescription id={`${id}-help`}>
                {t("Pictures, PDF, Word, email or text files up to 4 MB.")}
              </FieldDescription>
            </Field>
          )}
          <Field>
            <FieldLabel htmlFor={`${id}-notes`}>{t("Notes")}</FieldLabel>
            <Textarea
              id={`${id}-notes`}
              {...fields.register("notes")}
              maxLength={1000}
              aria-invalid={!!error}
            />
            <FieldError errors={[error]} />
          </Field>
          <RecordPicker initial={document ?? initial} options={options} />
        </FieldGroup>
      </form>
    </FormDialog>
  )
}
