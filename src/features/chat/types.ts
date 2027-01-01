export type ChatSettings = {
  enabled: boolean
  site_key: string
  title: string
  greeting: string
  language: "en" | "id"
  allowed_domains: string[]
}

export type VisitorMessage = {
  id: string
  from_visitor: boolean
  author: string | null
  body: string
  sent_at: string
}

export type ChatMessage = {
  id: string
  sender: "visitor" | "agent" | "note"
  body: string
  author: string | null
  sent_at: string
}

export type ChatConversation = {
  id: string
  visitor_name: string
  visitor_email: string | null
  page_url: string | null
  status: "open" | "snoozed" | "closed"
  assignee_id: string | null
  assignee_name: string | null
  contact_id: string | null
  unread: number
  messages: ChatMessage[]
}

export type Teammate = { id: string; full_name: string }
