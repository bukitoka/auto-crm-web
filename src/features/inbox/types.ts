export const CHANNELS = ["whatsapp", "instagram", "messenger", "livechat"] as const
export type Channel = (typeof CHANNELS)[number]

export type Status = "open" | "snoozed" | "closed"

export type Message = {
  id: string
  /** `them` is the customer, `us` a reply they see, `note` is for the team only. */
  from: "them" | "us" | "note"
  text: string
  at: number
  author?: string
}

export type Conversation = {
  id: string
  channel: Channel
  status: Status
  /** Teammate's name; `null` while nobody has taken it. */
  assignee: string | null
  unread: number
  /** A real website chat; without it the conversation is sample data. */
  live?: { pageUrl: string | null; contactId: string | null }
  customer: {
    name: string
    handle: string
    company?: string
    location?: string
    tags: string[]
  }
  messages: Message[]
}
