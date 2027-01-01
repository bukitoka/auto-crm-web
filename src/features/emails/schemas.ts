import { z } from "zod"
import { freeText, label, text } from "@/lib/validation"

export const sendEmailSchema = z.object({
  subject: text(label, 200, "Subject is required"),
  body: text(freeText, 20_000, "Write a message"),
  /** Optional deal to log the email on as well; `""` means none. */
  deal_id: z.string(),
})
export type SendEmailValues = z.infer<typeof sendEmailSchema>

export const emailTemplateSchema = sendEmailSchema.pick({ subject: true, body: true }).extend({
  name: text(label, 200, "Name is required"),
})
export type EmailTemplateValues = z.infer<typeof emailTemplateSchema>

/** The compose dialog also picks who to write to (on a deal page there can be several). */
export const composeEmailSchema = sendEmailSchema.extend({
  contact_id: z.string().min(1, "Choose who to email"),
})
export type ComposeEmailValues = z.infer<typeof composeEmailSchema>
