"use server"

import { revalidatePath } from "next/cache"
import { type ActionResult, runAction } from "@/lib/action-result"
import { apiFetch } from "@/lib/api-client"
import type { ChatConversation, ChatSettings } from "./types"

function call<T>(path: string, method: "GET" | "POST" | "PATCH" = "GET", body?: unknown) {
  return runAction(() => apiFetch<T>(`/chat${path}`, { method, body }))
}

const one = (id: string, rest = "") => `/conversations/${encodeURIComponent(id)}${rest}`

export async function listChats(): Promise<ActionResult<ChatConversation[]>> {
  return call("/conversations")
}

export async function getChat(id: string): Promise<ActionResult<ChatConversation>> {
  return call(one(id))
}

export async function markChatRead(id: string): Promise<ActionResult<ChatConversation>> {
  return call(one(id, "/read"), "POST")
}

export async function replyChat(
  id: string,
  message: string,
  note: boolean,
): Promise<ActionResult<ChatConversation>> {
  return call(one(id, "/messages"), "POST", { message, note })
}

export async function updateChat(
  id: string,
  change: { status?: ChatConversation["status"]; assignee_id?: string | null },
): Promise<ActionResult<ChatConversation>> {
  return call(one(id), "PATCH", change)
}

export async function saveVisitorAsContact(id: string): Promise<ActionResult<ChatConversation>> {
  const result = await call<ChatConversation>(one(id, "/contact"), "POST")
  if (result.ok) revalidatePath("/contacts")
  return result
}

export async function saveChatSettings(
  settings: Omit<ChatSettings, "site_key">,
): Promise<ActionResult<ChatSettings>> {
  const result = await runAction(() =>
    apiFetch<ChatSettings>("/chat/settings", { method: "PUT", body: settings }),
  )
  if (result.ok) revalidatePath("/settings")
  return result
}
