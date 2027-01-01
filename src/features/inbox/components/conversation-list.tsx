"use client"

import { ComboboxSelect } from "@/components/shared/combobox-select"
import { EmptyState } from "@/components/shared/empty-state"
import { EntityAvatar } from "@/components/shared/entity-avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useT } from "@/lib/i18n/client"
import { cn } from "@/lib/utils"
import { type Filters, lastMessage, timeAgo, type View } from "../inbox"
import { CHANNELS, type Channel, type Conversation, type Status } from "../types"
import { CHANNEL_INFO, ChannelIcon } from "./channels"

const VIEWS: { value: View; label: string }[] = [
  { value: "mine", label: "Mine" },
  { value: "unassigned", label: "Unassigned" },
  { value: "all", label: "All" },
]
const STATUSES = [
  { value: "open", label: "Open" },
  { value: "snoozed", label: "Snoozed" },
  { value: "closed", label: "Closed" },
]
const CHANNEL_OPTIONS = CHANNELS.map((value) => ({ value, label: CHANNEL_INFO[value].name }))

export function ConversationList({
  conversations,
  filters,
  onFilter,
  selectedId,
  onSelect,
  now,
  className,
}: {
  conversations: Conversation[]
  filters: Filters
  onFilter: (change: Partial<Filters>) => void
  selectedId: string | null
  onSelect: (id: string) => void
  now: number
  className?: string
}) {
  const t = useT()
  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="space-y-2 border-b p-3">
        <Tabs value={filters.view} onValueChange={(view) => onFilter({ view: view as View })}>
          <TabsList className="w-full">
            {VIEWS.map((view) => (
              <TabsTrigger key={view.value} value={view.value}>
                {t(view.label)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Input
          type="search"
          value={filters.search}
          onChange={(event) => onFilter({ search: event.target.value })}
          placeholder={t("Search conversations…")}
          aria-label={t("Search conversations…")}
        />
        <div className="grid grid-cols-2 gap-2">
          <ComboboxSelect
            options={STATUSES}
            value={filters.status}
            onChange={(status) => status && onFilter({ status: status as Status })}
            aria-label={t("Status")}
          />
          <ComboboxSelect
            options={CHANNEL_OPTIONS}
            value={filters.channel}
            onChange={(channel) => onFilter({ channel: channel as Channel | "" })}
            placeholder={t("All channels")}
            aria-label={t("Channel")}
            clearable
          />
        </div>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        {conversations.length === 0 ? (
          <EmptyState compact kind="search" title={t("No conversations here.")} />
        ) : (
          <ul className="space-y-1 p-2">
            {conversations.map((item) => {
              const last = lastMessage(item)
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(item.id)}
                    aria-current={item.id === selectedId}
                    className="flex w-full gap-3 rounded-md p-2 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:bg-muted"
                  >
                    <span className="relative shrink-0">
                      <EntityAvatar name={item.customer.name} />
                      <ChannelIcon
                        channel={item.channel}
                        className="absolute -right-1 -bottom-1 bg-card"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span
                          className={cn(
                            "truncate text-sm",
                            item.unread ? "font-semibold" : "font-medium",
                          )}
                        >
                          {item.customer.name}
                        </span>
                        {item.live ? null : <Badge variant="outline">{t("Sample")}</Badge>}
                        <span className="ml-auto text-xs text-muted-foreground">
                          {timeAgo(last.at, now)}
                        </span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm text-muted-foreground">
                          {last.from === "them" ? "" : `${t("Team")}: `}
                          {last.text}
                        </span>
                        {item.unread ? (
                          <span className="ml-auto min-w-5 shrink-0 rounded-full bg-primary px-1.5 text-center text-xs text-primary-foreground">
                            {item.unread}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </ScrollArea>
    </div>
  )
}
