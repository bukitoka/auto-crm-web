import { Plus } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { listConversations } from "@/features/assistant/api"
import { ConversationList } from "@/features/assistant/components/conversation-list"
import { getT } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()
  return { title: t("Chat history") }
}

export default async function ChatHistoryPage() {
  const t = await getT()
  const conversations = await listConversations()

  return (
    <>
      <PageHeader
        art="chat"
        title={t("Chat history")}
        description={t("Your conversations with the assistant. Pick one to continue it.")}
        actions={
          <Button asChild>
            <Link href="/assistant">
              <Plus />
              {t("New chat")}
            </Link>
          </Button>
        }
      />
      <ConversationList conversations={conversations.items} />
    </>
  )
}
