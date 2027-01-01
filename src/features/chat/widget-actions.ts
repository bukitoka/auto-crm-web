"use server"

// Called by visitors who are not signed in: the API checks the site key and chat token.
import { type ActionResult, runAction } from "@/lib/action-result"
import { apiFetch } from "@/lib/api-client"
import type { VisitorMessage } from "./types"

type Thread = { messages: VisitorMessage[] }

function path(site: string, rest: string) {
  return `/chat/public/${encodeURIComponent(site)}${rest}`
}

export async function startChat(
  site: string,
  input: { name: string; email: string; message: string; page_url: string },
): Promise<ActionResult<Thread & { token: string }>> {
  return runAction(() =>
    apiFetch<Thread & { token: string }>(path(site, "/conversations"), {
      method: "POST",
      auth: false,
      body: {
        name: input.name,
        email: input.email || null,
        message: input.message,
        page_url: /^https?:\/\//.test(input.page_url) ? input.page_url.slice(0, 500) : null,
      },
    }),
  )
}

export async function loadChat(site: string, token: string): Promise<ActionResult<Thread>> {
  return runAction(() =>
    apiFetch<Thread>(path(site, "/messages"), { auth: false, headers: { "X-Chat-Token": token } }),
  )
}

export async function sendChat(
  site: string,
  token: string,
  message: string,
): Promise<ActionResult<Thread>> {
  return runAction(() =>
    apiFetch<Thread>(path(site, "/messages"), {
      method: "POST",
      auth: false,
      headers: { "X-Chat-Token": token },
      body: { message },
    }),
  )
}
