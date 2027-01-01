import type { Channel, Conversation, Message, Status } from "./types"

export type View = "mine" | "unassigned" | "all"

export type Filters = { view: View; status: Status; channel: Channel | ""; search: string }

const DAY = 24 * 60 * 60 * 1000

export function lastMessage(conversation: Conversation) {
  return conversation.messages[conversation.messages.length - 1]
}

export function filterConversations(
  conversations: Conversation[],
  { view, status, channel, search }: Filters,
  me: string,
) {
  const words = search.trim().toLowerCase()
  return conversations
    .filter(
      (item) =>
        item.status === status &&
        (!channel || item.channel === channel) &&
        (view === "all" || item.assignee === (view === "mine" ? me : null)) &&
        (!words ||
          [item.customer.name, item.customer.handle, ...item.messages.map((m) => m.text)].some(
            (text) => text.toLowerCase().includes(words),
          )),
    )
    .sort((a, b) => lastMessage(b).at - lastMessage(a).at)
}

/**
 * Meta's channels only allow a free-form reply for 24 hours after the customer last wrote.
 * Live chat on our own site has no such limit.
 */
export function replyWindowClosed(conversation: Conversation, now: number) {
  if (conversation.channel === "livechat") return false
  const heard = conversation.messages.findLast((message) => message.from === "them")
  return !heard || now - heard.at > DAY
}

/** A reply also takes an unassigned conversation and reopens a finished one. */
export function addMessage(conversation: Conversation, message: Message): Conversation {
  const reply = message.from === "us"
  return {
    ...conversation,
    messages: [...conversation.messages, message],
    assignee: conversation.assignee ?? (reply ? (message.author ?? null) : null),
    status: reply ? "open" : conversation.status,
    unread: 0,
  }
}

/** "now", "5m", "3h" or "2d": short enough for the list, and the same in every timezone. */
export function timeAgo(at: number, now: number) {
  const minutes = Math.floor((now - at) / 60_000)
  if (minutes < 1) return "now"
  if (minutes < 60) return `${minutes}m`
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h`
  return `${Math.floor(minutes / (60 * 24))}d`
}
