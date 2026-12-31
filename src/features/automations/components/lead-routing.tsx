import { revalidatePath } from "next/cache"
import { parseInput, runAction } from "@/lib/action-result"
import { apiFetch } from "@/lib/api-client"
import { type LeadRoutingValues, leadRoutingSchema } from "../schemas"
import { LeadRoutingForm } from "./lead-routing-form"

export async function LeadRouting() {
  const settings = await apiFetch<LeadRoutingValues>("/integrations/lead-routing")

  async function save(values: LeadRoutingValues) {
    "use server"
    const data = parseInput(leadRoutingSchema, values)
    if (!data.ok) return data
    const result = await runAction(() =>
      apiFetch<LeadRoutingValues>("/integrations/lead-routing", {
        method: "PUT",
        body: data.data,
      }),
    )
    if (result.ok) {
      revalidatePath("/automations")
      revalidatePath("/follow-ups")
    }
    return result
  }

  return <LeadRoutingForm settings={settings} save={save} />
}
