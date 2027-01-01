import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { apiFetch } from "@/lib/api-client"
import { getT } from "@/lib/i18n/server"
import type { BillingDocument } from "../types"
import { BillingList } from "./billing-list"
import { NewDocumentDialog } from "./new-document-dialog"

export async function BillingCard({
  dealId,
  dealTitle,
  dealValue,
  readOnly,
}: {
  dealId: string
  dealTitle: string
  dealValue: number
  readOnly: boolean
}) {
  const t = await getT()
  const documents = await apiFetch<BillingDocument[]>("/billing", { query: { deal_id: dealId } })
  const props = { dealId, dealTitle, dealValue }

  return (
    <Card className="lg:col-span-3">
      <CardHeader>
        <CardTitle>
          <h2>{t("Quotes and invoices")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <BillingList documents={documents} readOnly={readOnly} />
        {readOnly ? null : (
          <div className="flex flex-wrap gap-2">
            <NewDocumentDialog kind="quote" {...props} />
            <NewDocumentDialog kind="invoice" {...props} />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
