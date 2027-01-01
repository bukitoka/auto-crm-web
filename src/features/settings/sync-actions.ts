"use server"

import { revalidatePath } from "next/cache"
import { type ActionResult, runAction } from "@/lib/action-result"
import { apiFetch } from "@/lib/api-client"

export async function stopSync(provider: "google" | "microsoft"): Promise<ActionResult> {
  const result = await runAction(() =>
    apiFetch<void>(`/workspace-sync/connections/${encodeURIComponent(provider)}`, {
      method: "DELETE",
    }),
  )
  if (result.ok) revalidatePath("/settings")
  return result
}
