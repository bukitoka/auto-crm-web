import { z } from "zod"
import { emptyToNull } from "@/lib/form"
import { toDateInput } from "@/lib/format"
import { label, text } from "@/lib/validation"
import type { Deal, DealPayload } from "./types"

export const dealFormSchema = z.object({
  title: text(label, 200, "Title is required"),
  value: z
    .string()
    .trim()
    .regex(/^\d{1,12}(\.\d{1,2})?$/, "Enter an amount"),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, "Use a 3-letter code, e.g. USD")
    .toUpperCase(),
  stage_id: z.string().min(1, "Pick a stage"),
  contact_id: z.string(),
  company_id: z.string(),
  expected_close_date: z.string(),
  lost_reason: z.string(),
})
export type DealFormValues = z.infer<typeof dealFormSchema>

export function emptyDealForm(stageId = ""): DealFormValues {
  return {
    title: "",
    value: "",
    currency: "USD",
    stage_id: stageId,
    contact_id: "",
    company_id: "",
    expected_close_date: "",
    lost_reason: "",
  }
}

export function dealToForm(deal: Deal): DealFormValues {
  return {
    title: deal.title,
    value: String(Number(deal.value)),
    currency: deal.currency,
    stage_id: deal.stage_id,
    contact_id: deal.contact_id ?? "",
    company_id: deal.company_id ?? "",
    expected_close_date: toDateInput(deal.expected_close_date),
    lost_reason: deal.lost_reason ?? "",
  }
}

export function toDealPayload(values: DealFormValues): DealPayload {
  return { ...(emptyToNull(values) as Omit<DealPayload, "value">), value: Number(values.value) }
}

/** A pipeline stage as edited in the "Edit pipeline" sheet (won/lost exclusivity is checked by the API). */
export const stageFormSchema = z.object({
  name: text(label, 100, "Name is required"),
  probability: z.number().int().min(0, "Use 0–100%").max(100, "Use 0–100%"),
  is_won: z.boolean(),
  is_lost: z.boolean(),
})
export type StageFormValues = z.infer<typeof stageFormSchema>
