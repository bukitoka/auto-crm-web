import { apiFetch } from "@/lib/api-client"
import type { Entity, RecordFields } from "../types"
import { CustomFieldsPanel } from "./custom-fields-panel"

/** Shown on a record's page once the workspace has custom fields for it. */
export async function CustomFieldsCard({
  entity,
  recordId,
  readOnly,
}: {
  entity: Entity
  recordId: string
  readOnly: boolean
}) {
  const data = await apiFetch<RecordFields>(`/custom-fields/values/${entity}/${recordId}`).catch(
    () => null,
  )
  if (!data || data.fields.length === 0) return null
  return <CustomFieldsPanel entity={entity} recordId={recordId} readOnly={readOnly} {...data} />
}
