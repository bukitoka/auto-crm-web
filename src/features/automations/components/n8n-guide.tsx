"use client"

import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useT } from "@/lib/i18n/client"

export function N8nGuide({ events }: { events: string[] }) {
  const t = useT()
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowUpFromLine className="size-4" /> {t("Outbound: CRM → n8n")}
          </CardTitle>
          <CardDescription>
            {t("Trigger workflows when something happens in the CRM.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <ol className="list-decimal space-y-1.5 pl-5 text-muted-foreground">
            <li>
              {t("In n8n, add a")} <strong className="text-foreground">{t("Webhook")}</strong>{" "}
              {t("trigger node (POST) and copy its production URL.")}
            </li>
            <li>
              {t("Create a subscription below for the event you care about, pasting that URL.")}
            </li>
            <li>
              {t("Copy the signing secret (shown once) and verify the")}{" "}
              <code className="font-mono text-xs">{t("X-AutoCRM-Signature")}</code>{" "}
              {t("header, an HMAC-SHA256 of the raw body.")}
            </li>
          </ol>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {events.map((event) => (
              <Badge key={event} variant="outline" className="font-mono">
                {event}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowDownToLine className="size-4" /> {t("Inbound: n8n → CRM")}
          </CardTitle>
          <CardDescription>{t("Let workflows read and write CRM data.")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            {t("Use an")} <strong className="text-foreground">{t("HTTP Request")}</strong>{" "}
            {t("node with the header")} <code className="font-mono text-xs">{t("X-API-Key")}</code>{" "}
            {t("set to the API's")}{" "}
            <code className="font-mono text-xs">{t("AUTOMATION_API_KEY")}</code>
            {t(". Every endpoint accepts it.")}
          </p>
          <p>
            {t("Web-form leads go to")}{" "}
            <code className="font-mono text-xs">{t("POST /api/v1/integrations/leads")}</code>{" "}
            {t("with")} <code className="font-mono text-xs">{t("first_name, email")}</code>{" "}
            {t("and optional")}{" "}
            <code className="font-mono text-xs">
              {t("last_name, phone, company_name, message, source")}
            </code>
            .
          </p>
          <p>
            {t(
              "Starter workflows (lead scoring, deal-won alerts, overdue digest, web-form intake) live in",
            )}{" "}
            <code className="font-mono text-xs">{t("auto-crm-automation/workflows/")}</code>.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
