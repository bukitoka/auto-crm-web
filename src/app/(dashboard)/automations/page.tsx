import { Plus } from "lucide-react"
import type { Metadata } from "next"
import { ForbiddenState } from "@/components/shared/forbidden-state"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { getCurrentUser } from "@/features/auth/api"
import { listWebhookEvents, listWebhooks } from "@/features/automations/api"
import { DeliveryHistory } from "@/features/automations/components/delivery-history"
import { LeadRouting } from "@/features/automations/components/lead-routing"
import { N8nGuide } from "@/features/automations/components/n8n-guide"
import { WebhookFormDialog } from "@/features/automations/components/webhook-form-dialog"
import { WebhooksTable } from "@/features/automations/components/webhooks-table"
import { canManageWorkspace } from "@/features/users/roles"
import { getT } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()
  return { title: t("Automations") }
}

export default async function AutomationsPage() {
  const t = await getT()
  const user = await getCurrentUser()
  if (!canManageWorkspace(user)) {
    return <ForbiddenState description={t("Only the super admin manages automations.")} />
  }

  const [webhooks, events] = await Promise.all([listWebhooks(), listWebhookEvents()])

  return (
    <>
      <PageHeader
        art="webhook"
        title={t("Automations")}
        description={t("Connect the CRM to n8n with signed webhooks and an API key.")}
        actions={
          <WebhookFormDialog
            events={events}
            trigger={
              <Button>
                <Plus />
                {t("New subscription")}
              </Button>
            }
          />
        }
      />
      <N8nGuide events={events} />
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("Webhook subscriptions")}</h2>
        <WebhooksTable webhooks={webhooks} events={events} />
      </section>
      <LeadRouting />
      <DeliveryHistory />
    </>
  )
}
