"use server"

import { revalidatePath } from "next/cache"
import type { Activity } from "@/features/activities/types"
import { type ActionResult, parseInput, runAction } from "@/lib/action-result"
import { apiFetch } from "@/lib/api-client"
import {
  type EmailTemplateValues,
  emailTemplateSchema,
  type SendEmailValues,
  sendEmailSchema,
} from "./schemas"
import type { EmailTemplate } from "./templates"

export async function listEmailTemplates(): Promise<ActionResult<EmailTemplate[]>> {
  return runAction(() => apiFetch<EmailTemplate[]>("/emails/templates"))
}

/** Create a template, or replace the one with `id`. */
export async function saveEmailTemplate(
  id: string | null,
  values: EmailTemplateValues,
): Promise<ActionResult<EmailTemplate>> {
  const parsed = parseInput(emailTemplateSchema, values)
  if (!parsed.ok) return parsed

  const result = await runAction(() =>
    apiFetch<EmailTemplate>(id ? `/emails/templates/${id}` : "/emails/templates", {
      method: id ? "PUT" : "POST",
      body: parsed.data,
    }),
  )
  if (result.ok) revalidatePath("/settings")
  return result
}

export async function deleteEmailTemplate(id: string): Promise<ActionResult> {
  const result = await runAction(() =>
    apiFetch<void>(`/emails/templates/${id}`, { method: "DELETE" }),
  )
  if (result.ok) revalidatePath("/settings")
  return result
}

/**
 * Email a contact through the API (sent through Brevo). Replies go to
 * the signed-in user, and the email is logged on the contact's timeline.
 */
export async function sendEmail(
  contactId: string,
  values: SendEmailValues,
): Promise<ActionResult<Activity>> {
  const parsed = parseInput(sendEmailSchema, values)
  if (!parsed.ok) return parsed

  const { subject, body, deal_id } = parsed.data
  const result = await runAction(() =>
    apiFetch<Activity>("/emails", {
      method: "POST",
      body: { contact_id: contactId, subject, body, deal_id: deal_id || null },
    }),
  )
  if (result.ok) {
    revalidatePath(`/contacts/${contactId}`)
    revalidatePath(`/contacts/${contactId}/call-prep`)
    revalidatePath("/follow-ups")
    if (deal_id) revalidatePath(`/deals/${deal_id}`)
  }
  return result
}
