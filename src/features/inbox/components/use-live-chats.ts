import { useCallback, useEffect, useState } from "react"
import { getChat, listChats, markChatRead } from "@/features/chat/actions"
import type { ChatConversation } from "@/features/chat/types"

const POLL_MS = 4000

/**
 * The website chats, refreshed while the inbox is on screen. The list carries only each
 * chat's latest message; the open one is fetched whole.
 */
export function useLiveChats(
  initial: ChatConversation[],
  openId: string | null,
  canWrite: boolean,
) {
  const [chats, setChats] = useState(initial)
  const [open, setOpen] = useState<ChatConversation | null>(null)
  const isLive = chats.some((chat) => chat.id === openId)

  /** Take in what an action returned, without waiting for the next poll. */
  const apply = useCallback((chat: ChatConversation) => {
    setOpen(chat)
    setChats((all) =>
      all.map((item) =>
        item.id === chat.id ? { ...chat, messages: chat.messages.slice(-1) } : item,
      ),
    )
  }, [])

  useEffect(() => {
    let stopped = false
    async function poll() {
      if (document.hidden) return
      const [list, current] = await Promise.all([
        listChats(),
        openId && isLive ? getChat(openId) : null,
      ])
      if (stopped) return
      if (list.ok) setChats(list.data)
      if (!current?.ok) return
      // Reading it is what clears the count, also for messages arriving while it is open.
      if (canWrite && current.data.unread > 0) {
        const read = await markChatRead(current.data.id)
        if (!stopped && read.ok) apply(read.data)
      } else apply(current.data)
    }
    void poll()
    const timer = setInterval(() => void poll(), POLL_MS)
    return () => {
      stopped = true
      clearInterval(timer)
    }
  }, [openId, isLive, canWrite, apply])

  // Until the whole thread arrives, the open chat shows what the list has.
  const merged = chats.map((chat) => (open?.id === chat.id && openId === chat.id ? open : chat))
  return { chats: merged, apply }
}
