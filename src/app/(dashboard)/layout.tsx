import { cookies } from "next/headers"
import { AppSidebar } from "@/components/layout/app-sidebar"
import type { Notice } from "@/components/layout/notification-bell"
import { SiteHeader } from "@/components/layout/site-header"
import { ReadOnlyBanner } from "@/components/shared/read-only-banner"
import { ScrollArea } from "@/components/ui/scroll-area"
import { SIDEBAR_DEFAULT_WIDTH, SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { getChangelog } from "@/features/about/changelog"
import { listConversations } from "@/features/assistant/api"
import { getCurrentUser } from "@/features/auth/api"
import type { ChatConversation } from "@/features/chat/types"
import { canWriteCrm } from "@/features/users/roles"
import { apiFetch } from "@/lib/api-client"
import { getApiVersion, webVersion } from "@/lib/app-version"

export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  const [user, cookieStore, recentChats, apiVersion, changelog, followUps, unread] =
    await Promise.all([
      getCurrentUser(),
      cookies(),
      // The sidebar's "Recent chats" are optional: never break every page over them.
      listConversations({ size: 8 })
        .then((page) => page.items)
        .catch(() => []),
      getApiVersion(),
      getChangelog(),
      apiFetch<Notice[]>("/dashboard/follow-ups").catch(() => []),
      apiFetch<ChatConversation[]>("/chat/conversations", { query: { unread: true } }).catch(
        () => [],
      ),
    ])
  const notices: Notice[] = [
    ...unread.map((chat) => ({ kind: "chat" as const, id: chat.id, title: chat.visitor_name })),
    ...followUps,
  ]
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false"
  // Width chosen by dragging the sidebar edge (saved by SidebarRail); clamped by the provider.
  const defaultWidth = Number(cookieStore.get("sidebar_width")?.value) || SIDEBAR_DEFAULT_WIDTH

  return (
    // "Islands": the sidebar and the page float as rounded panels on the shell colour (md and up).
    <SidebarProvider defaultOpen={defaultOpen} defaultWidth={defaultWidth} className="md:bg-shell">
      <AppSidebar
        variant="floating"
        user={user}
        recentChats={recentChats}
        versions={{ web: webVersion, api: apiVersion }}
        changelog={changelog}
      />
      {/* min-w-0 lets wide content (e.g. the deals canvas) scroll instead of stretching the page. */}
      <SidebarInset className="h-svh min-w-0 overflow-hidden md:my-2 md:mr-2 md:h-[calc(100svh-1rem)] md:rounded-l-md md:rounded-r-[2rem]">
        <ScrollArea className="min-h-0 flex-1">
          <SiteHeader notices={notices} />
          <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
            {canWriteCrm(user) ? null : <ReadOnlyBanner />}
            {children}
          </div>
        </ScrollArea>
      </SidebarInset>
    </SidebarProvider>
  )
}
