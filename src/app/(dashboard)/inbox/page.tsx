import type { Metadata } from "next"
import { PageHeader } from "@/components/shared/page-header"
import { getCurrentUser } from "@/features/auth/api"
import type { ChatConversation, ChatSettings, Teammate } from "@/features/chat/types"
import { ChannelsDialog } from "@/features/inbox/components/channels-dialog"
import { Inbox } from "@/features/inbox/components/inbox"
import { canWriteCrm } from "@/features/users/roles"
import { apiFetch } from "@/lib/api-client"
import { getT } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()
  return { title: t("Inbox") }
}

export default async function InboxPage() {
  const t = await getT()
  const [user, chats, teammates, settings] = await Promise.all([
    getCurrentUser(),
    apiFetch<ChatConversation[]>("/chat/conversations"),
    apiFetch<Teammate[]>("/chat/teammates"),
    apiFetch<ChatSettings>("/chat/settings"),
  ])
  // Sent to the browser so both render the same "5m ago".
  const now = Date.now()

  return (
    <>
      <PageHeader
        title={t("Inbox")}
        description={t("WhatsApp, Instagram, Messenger and live chat in one place.")}
        actions={<ChannelsDialog liveChatOn={settings.enabled} />}
      />
      <Inbox
        me={user.full_name}
        readOnly={!canWriteCrm(user)}
        now={now}
        chats={chats}
        teammates={teammates}
      />
    </>
  )
}
