"use server"

import { revalidatePath } from "next/cache"
import { type ActionResult, runAction } from "@/lib/action-result"
import { apiFetch } from "@/lib/api-client"
import type { CustomField, Entity, FieldType, RecordFields } from "./types"

const PAGES = { contact: "/contacts", company: "/companies", deal: "/deals" }

export async function createCustomField(field: {
  entity: Entity
  label: string
  type: FieldType
  options: string[]
}): Promise<ActionResult<CustomField>> {
  const result = await runAction(() =>
    apiFetch<CustomField>("/custom-fields", { method: "POST", body: field }),
  )
  if (result.ok) revalidatePath("/settings")
  return result
}

export async function deleteCustomField(id: string): Promise<ActionResult> {
  const result = await runAction(() =>
    apiFetch<void>(`/custom-fields/${encodeURIComponent(id)}`, { method: "DELETE" }),
  )
  if (result.ok) revalidatePath("/settings")
  return result
}

export async function saveCustomValues(
  entity: Entity,
  recordId: string,
  values: Record<string, string>,
): Promise<ActionResult<RecordFields>> {
  if (!(entity in PAGES)) return { ok: false, error: "Invalid record", status: 422 }
  const result = await runAction(() =>
    apiFetch<RecordFields>(`/custom-fields/values/${entity}/${encodeURIComponent(recordId)}`, {
      method: "PUT",
      body: { values },
    }),
  )
  if (result.ok) revalidatePath(`${PAGES[entity]}/${recordId}`)
  return result
}
