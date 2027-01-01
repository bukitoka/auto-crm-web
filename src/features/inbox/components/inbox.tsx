"use client"

import Link from "next/link"
import { useState, useTransition } from "react"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { replyChat, saveVisitorAsContact, updateChat } from "@/features/chat/actions"
import type { ChatConversation, Teammate } from "@/features/chat/types"
import type { ActionResult } from "@/lib/action-result"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { cn } from "@/lib/utils"
import { addMessage, type Filters, filterConversations } from "../inbox"
import { fromChat } from "../live"
import { SAMPLE_TEAMMATES, sampleConversations } from "../sample-data"
import type { Conversation } from "../types"
import { ConversationList } from "./conversation-list"
import { CustomerPanel } from "./customer-panel"
import { Thread } from "./thread"
import { useLiveChats } from "./use-live-chats"

/**
 * Website chats are real. The other channels show sample conversations kept in memory until
 * they are connected.
 */
export function Inbox({
  me,
  readOnly,
  now,
  chats: initialChats,
  teammates,
}: {
  me: string
  readOnly: boolean
  now: number
  chats: ChatConversation[]
  teammates: Teammate[]
}) {
  const t = useT()
  const [samples, setSamples] = useState(() => sampleConversations(now, me))
  const [filters, setFilters] = useState<Filters>({
    view: "all",
    status: "open",
    channel: "",
    search: "",
  })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [clock, setClock] = useState(now)
  const [isSaving, startSaving] = useTransition()
  const { chats, apply } = useLiveChats(initialChats, selectedId, !readOnly)
  const conversations = [...chats.map(fromChat), ...samples]
  const shown = filterConversations(conversations, filters, me)
  const selected = conversations.find((item) => item.id === selectedId)
  const names = selected?.live
    ? teammates.map((teammate) => teammate.full_name)
    : [me, ...SAMPLE_TEAMMATES]
  // Newest messages can be later than the clock the server rendered with.
  const time = Math.max(clock, ...conversations.flatMap((c) => c.messages.map((m) => m.at)))

  const update = (id: string, change: (item: Conversation) => Conversation) =>
    setSamples((all) => all.map((item) => (item.id === id ? change(item) : item)))

  function run(action: Promise<ActionResult<ChatConversation>>, message?: string) {
    startSaving(async () => {
      const result = await action
      if (result.ok) {
        apply(result.data)
        setClock(Date.now())
      }
      if (!result.ok || message) toastResult(result, message ?? "")
    })
  }

  function select(id: string) {
    setSelectedId(id)
    setClock(Date.now())
    update(id, (item) => ({ ...item, unread: 0 }))
  }

  function assign(name: string | null) {
    if (!selected) return
    if (!selected.live) return update(selected.id, (item) => ({ ...item, assignee: name }))
    const teammate = teammates.find((item) => item.full_name === name)
    run(updateChat(selected.id, { assignee_id: teammate?.id ?? null }))
  }

  function send(from: "us" | "note", text: string) {
    if (!selected) return
    if (selected.live) return run(replyChat(selected.id, text, from === "note"))
    const at = Date.now()
    setClock(at)
    update(selected.id, (item) =>
      addMessage(item, { id: `${item.id}-${at}`, from, text, at, author: me }),
    )
  }

  const contactAction = !selected?.live ? null : selected.live.contactId ? (
    <Button asChild variant="outline" size="sm" className="w-full">
      <Link href={`/contacts/${selected.live.contactId}`}>{t("View contact")}</Link>
    </Button>
  ) : readOnly ? null : (
    <Button
      variant="outline"
      size="sm"
      className="w-full"
      disabled={isSaving}
      onClick={() => run(saveVisitorAsContact(selected.id), "Saved")}
    >
      {t("Add to contacts")}
    </Button>
  )

  return (
    <div className="grid h-[calc(100svh-13rem)] min-h-128 overflow-hidden rounded-lg border bg-card lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)_17rem]">
      <ConversationList
        conversations={shown}
        filters={filters}
        onFilter={(change) => setFilters((old) => ({ ...old, ...change }))}
        selectedId={selectedId}
        onSelect={select}
        now={time}
        // Small screens show the list or the conversation, one at a time.
        className={cn("lg:border-r", selected && "hidden lg:flex")}
      />
      {selected ? (
        <>
          <Thread
            conversation={selected}
            teammates={names.map((name) => ({ value: name, label: name }))}
            // The super admin only reads CRM records, but may answer website chats.
            readOnly={readOnly && !selected.live}
            contactAction={contactAction}
            now={time}
            onBack={() => setSelectedId(null)}
            onAssign={assign}
            onStatus={(status) => {
              if (selected.live) return run(updateChat(selected.id, { status }))
              update(selected.id, (item) => ({ ...item, status }))
            }}
            onSend={send}
          />
          <aside className="hidden min-h-0 border-l xl:block" aria-label={t("Customer details")}>
            <CustomerPanel conversation={selected} action={contactAction} />
          </aside>
        </>
      ) : (
        <div className="hidden items-center justify-center lg:flex xl:col-span-2">
          <EmptyState compact kind="chat" title={t("Pick a conversation to read it.")} />
        </div>
      )}
    </div>
  )
}
