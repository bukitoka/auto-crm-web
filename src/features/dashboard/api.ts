import "server-only"
import { apiFetch } from "@/lib/api-client"
import type { Period } from "./period"
import type { DashboardSummary } from "./types"

/** Without a period the API reports on the last 30 days. */
export function getDashboardSummary(period?: Period) {
  const query = period ? `?start=${period.start}&end=${period.end}` : ""
  return apiFetch<DashboardSummary>(`/dashboard/summary${query}`)
}
