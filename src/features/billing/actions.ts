"use server"

import { revalidatePath } from "next/cache"
import { type ActionResult, runAction } from "@/lib/action-result"
import { apiFetch } from "@/lib/api-client"
import type { BillingDocument, NewDocument, Status } from "./types"

async function change<T>(path: string, method: "POST" | "PATCH" | "DELETE", body?: unknown) {
  const result = await runAction(() => apiFetch<T>(`/billing${path}`, { method, body }))
  if (result.ok) revalidatePath("/deals", "layout")
  return result
}

export async function createBillingDocument(
  document: NewDocument,
): Promise<ActionResult<BillingDocument>> {
  return change("", "POST", document)
}

export async function setBillingStatus(
  id: string,
  status: Status,
): Promise<ActionResult<BillingDocument>> {
  return change(`/${encodeURIComponent(id)}`, "PATCH", { status })
}

export async function invoiceQuote(id: string): Promise<ActionResult<BillingDocument>> {
  return change(`/${encodeURIComponent(id)}/invoice`, "POST")
}

export async function deleteBillingDocument(id: string): Promise<ActionResult> {
  return change(`/${encodeURIComponent(id)}`, "DELETE")
}
