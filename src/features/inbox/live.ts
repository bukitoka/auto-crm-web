import type { ChatConversation } from "@/features/chat/types"
import type { Conversation } from "./types"

/** A website chat in the inbox's shape. */
export function fromChat(chat: ChatConversation): Conversation {
  return {
    id: chat.id,
    channel: "livechat",
    status: chat.status,
    assignee: chat.assignee_name,
    unread: chat.unread,
    live: { pageUrl: chat.page_url, contactId: chat.contact_id },
    customer: { name: chat.visitor_name, handle: chat.visitor_email ?? "", tags: [] },
    messages: chat.messages.map((message) => ({
      id: message.id,
      from: message.sender === "visitor" ? "them" : message.sender === "agent" ? "us" : "note",
      text: message.body,
      at: Date.parse(message.sent_at),
      author: message.author ?? undefined,
    })),
  }
}
