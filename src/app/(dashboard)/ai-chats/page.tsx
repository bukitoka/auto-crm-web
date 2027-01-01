import type { Metadata } from "next"
import Link from "next/link"
import { ForbiddenState } from "@/components/shared/forbidden-state"
import { PageHeader } from "@/components/shared/page-header"
import { PaginationBar } from "@/components/shared/pagination-bar"
import { ParamSelect } from "@/components/shared/param-select"
import { SearchInput } from "@/components/shared/search-input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { listConversations } from "@/features/assistant/api"
import { ConversationsAdminTable } from "@/features/assistant/components/conversations-admin-table"
import { getCurrentUser } from "@/features/auth/api"
import { listUserOptions } from "@/features/users/api"
import { canViewTeam } from "@/features/users/roles"
import { getT } from "@/lib/i18n/server"
import { getListParams, getParam } from "@/lib/search-params"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()
  return { title: t("AI chats") }
}

export default async function AiChatsPage({ searchParams }: PageProps<"/ai-chats">) {
  const t = await getT()
  const user = await getCurrentUser()
  if (!canViewTeam(user)) {
    return <ForbiddenState description={t("Only the super admin can read other admins' chats.")} />
  }

  const params = await searchParams
  const archived = getParam(params, "status") === "archived"
  const { page, size, search } = getListParams(params)
  const [conversations, users] = await Promise.all([
    listConversations({
      scope: "all",
      archived,
      search,
      user_id: getParam(params, "user"),
      page,
      size,
    }),
    listUserOptions(),
  ])

  return (
    <>
      <PageHeader
        art="chat"
        title={t("AI chats")}
        description={t("Read what admins asked the assistant. Chats are view-only.")}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Tabs value={archived ? "archived" : "active"}>
          <TabsList>
            <TabsTrigger value="active" asChild>
              <Link href="/ai-chats">{t("Active")}</Link>
            </TabsTrigger>
            <TabsTrigger value="archived" asChild>
              <Link href="/ai-chats?status=archived">{t("Archived")}</Link>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:justify-end">
          <SearchInput placeholder={t("Search chat titles…")} />
          <ParamSelect
            param="user"
            allLabel={t("All users")}
            options={users.map((u) => ({ value: u.id, label: u.full_name }))}
          />
        </div>
      </div>
      <ConversationsAdminTable
        key={`${archived}-${page}`}
        conversations={conversations.items}
        archived={archived}
      />
      <PaginationBar
        pathname="/ai-chats"
        searchParams={params}
        page={conversations.page}
        size={conversations.size}
        total={conversations.total}
      />
    </>
  )
}
