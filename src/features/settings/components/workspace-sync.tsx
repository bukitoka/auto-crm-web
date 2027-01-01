import { RefreshCw } from "lucide-react"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { apiFetch } from "@/lib/api-client"
import { getT } from "@/lib/i18n/server"
import { getParam } from "@/lib/search-params"
import type { SearchParams } from "@/lib/types"
import { StopSyncButton } from "./stop-sync-button"

type Connection = { provider: "google" | "microsoft"; failed: boolean }

export async function WorkspaceSync({ params }: { params: SearchParams }) {
  const t = await getT()
  const providers = await apiFetch<("google" | "microsoft")[]>("/workspace-sync/providers")
  const connections = await apiFetch<Connection[]>("/workspace-sync/connections").catch(() => [])
  const sync = getParam(params, "sync")
  const events = Number(getParam(params, "events")) || 0
  const emails = Number(getParam(params, "emails")) || 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("Calendar and email sync")}</CardTitle>
        <CardDescription>
          {t("Import upcoming meetings and log recent inbox messages that match your contacts.")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {sync === "done" ? (
          <p role="status" className="text-sm text-success">
            {t("{events} events added or updated · {emails} emails logged", { events, emails })}
          </p>
        ) : sync === "failed" || sync === "unavailable" ? (
          <p role="status" className="text-sm text-destructive">
            {t("Sync could not finish. Connect again to retry.")}
          </p>
        ) : null}
        {providers.length ? (
          <ul className="space-y-3">
            {providers.map((provider) => {
              const name = provider === "google" ? t("Google") : t("Microsoft")
              const connection = connections.find((item) => item.provider === provider)
              return (
                <li key={provider} className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" asChild>
                    <a href={`/settings/sync/start?provider=${provider}`}>
                      <RefreshCw /> {t("Sync")} {name}
                    </a>
                  </Button>
                  {connection && !connection.failed ? (
                    <>
                      <span className="text-sm text-muted-foreground">
                        {t("Syncing every 15 minutes")}
                      </span>
                      <StopSyncButton provider={provider} name={name} />
                    </>
                  ) : (
                    <Button variant="ghost" asChild>
                      <a href={`/settings/sync/start?provider=${provider}&keep=true`}>
                        {connection ? t("Connect again") : t("Keep syncing")}
                      </a>
                    </Button>
                  )}
                  {connection?.failed ? (
                    <p role="status" className="w-full text-sm text-destructive">
                      {t("Automatic sync stopped: {name} refused access.", { name })}
                    </p>
                  ) : null}
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState compact kind="webhook" title={t("No sync providers are configured.")} />
        )}
      </CardContent>
    </Card>
  )
}
