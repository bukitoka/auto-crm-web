import type { Metadata } from "next"
import { EmptyState } from "@/components/shared/empty-state"
import { WidgetChat } from "@/features/chat/components/widget-chat"
import type { ChatSettings } from "@/features/chat/types"
import { apiFetch } from "@/lib/api-client"
import { LocaleProvider } from "@/lib/i18n/client"
import { getParam } from "@/lib/search-params"

export const metadata: Metadata = { title: "Chat", robots: { index: false } }

/** What the website snippet shows in its frame. Public. */
export default async function WidgetPage({ searchParams }: PageProps<"/widget">) {
  const params = await searchParams
  const site = getParam(params, "site") ?? ""
  const settings = /^[a-f0-9]{24}$/.test(site)
    ? await apiFetch<ChatSettings>(`/chat/public/${site}`, { auth: false }).catch(() => null)
    : null

  if (!settings) return <EmptyState plain kind="chat" title="Chat is not available right now." />

  return (
    <LocaleProvider locale={settings.language}>
      <WidgetChat
        site={site}
        title={settings.title}
        greeting={settings.greeting}
        pageUrl={getParam(params, "page") ?? ""}
      />
    </LocaleProvider>
  )
}
