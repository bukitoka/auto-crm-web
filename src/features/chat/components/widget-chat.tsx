"use client"

import { SendHorizontal, X } from "lucide-react"
import { type FormEvent, useEffect, useRef, useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Textarea } from "@/components/ui/textarea"
import { useT } from "@/lib/i18n/client"
import { cn } from "@/lib/utils"
import type { VisitorMessage } from "../types"
import { loadChat, sendChat, startChat } from "../widget-actions"

const POLL_MS = 4000

// Browsers that block storage in frames still chat; they just start over on reload.
function remember(key: string, token: string) {
  try {
    if (token) localStorage.setItem(key, token)
    else localStorage.removeItem(key)
  } catch {}
}

function recall(key: string) {
  try {
    return localStorage.getItem(key) ?? ""
  } catch {
    return ""
  }
}

/** Only ever tells the page that embeds us to close or to show a dot: nothing private. */
function tellHost(message: "autocrm:close" | "autocrm:unread") {
  window.parent.postMessage(message, "*")
}

export function WidgetChat({
  site,
  title,
  greeting,
  pageUrl,
}: {
  site: string
  title: string
  greeting: string
  pageUrl: string
}) {
  const t = useT()
  const key = `autocrm-chat-${site}`
  const [token, setToken] = useState("")
  const [messages, setMessages] = useState<VisitorMessage[]>([])
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [text, setText] = useState("")
  const [error, setError] = useState("")
  const [isPending, startTransition] = useTransition()
  const viewport = useRef<HTMLDivElement>(null)
  const seen = useRef(0)

  useEffect(() => setToken(recall(key)), [key])

  useEffect(() => {
    if (!token) return
    let stopped = false
    async function poll() {
      if (document.hidden) return
      const result = await loadChat(site, token)
      if (stopped) return
      if (result.ok) setMessages(result.data.messages)
      else if (result.status === 404) {
        remember(key, "")
        setToken("")
        setMessages([])
      }
    }
    void poll()
    const timer = setInterval(() => void poll(), POLL_MS)
    return () => {
      stopped = true
      clearInterval(timer)
    }
  }, [site, token, key])

  // Keyed on the newest id: polling hands us a new array even when nothing changed.
  const newest = messages.at(-1)?.id
  const replies = messages.filter((message) => !message.from_visitor).length
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll when a message arrives
  useEffect(() => {
    if (viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight
  }, [newest])
  useEffect(() => {
    if (replies > seen.current && seen.current > 0) tellHost("autocrm:unread")
    seen.current = replies
  }, [replies])

  function submit(event: FormEvent) {
    event.preventDefault()
    const message = text.trim()
    if (!message || (!token && !name.trim())) return
    setError("")
    startTransition(async () => {
      if (token) {
        const result = await sendChat(site, token, message)
        if (!result.ok) return setError(result.error)
        setMessages(result.data.messages)
      } else {
        const result = await startChat(site, {
          name: name.trim(),
          email: email.trim(),
          message,
          page_url: pageUrl,
        })
        if (!result.ok) return setError(result.error)
        remember(key, result.data.token)
        setToken(result.data.token)
        setMessages(result.data.messages)
      }
      setText("")
    })
  }

  return (
    <div className="flex h-svh flex-col bg-card text-card-foreground">
      <header className="flex items-center gap-2 bg-primary px-4 py-3 text-primary-foreground">
        <h1 className="mr-auto truncate font-semibold">{title}</h1>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => tellHost("autocrm:close")}
          aria-label={t("Close chat")}
        >
          <X />
        </Button>
      </header>
      <ScrollArea className="min-h-0 flex-1" viewportRef={viewport}>
        <ul className="space-y-3 p-4" aria-live="polite">
          <li className="max-w-[85%] rounded-lg bg-muted px-3 py-2 text-sm">{greeting}</li>
          {messages.map((message) => (
            <li
              key={message.id}
              className={cn("flex flex-col", message.from_visitor ? "items-end" : "items-start")}
            >
              <p
                className={cn(
                  "max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap wrap-break-word",
                  message.from_visitor ? "bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                {message.body}
              </p>
              {message.author ? (
                <span className="text-xs text-muted-foreground">{message.author}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <form onSubmit={submit} className="space-y-2 border-t p-3">
        {token ? null : (
          <>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-label={t("Your name")}
              placeholder={t("Your name")}
              maxLength={100}
              autoComplete="name"
              required
            />
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-label={t("Email (optional)")}
              placeholder={t("Email (optional)")}
              autoComplete="email"
            />
          </>
        )}
        <div className="flex items-end gap-2">
          <Textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                submit(event)
              }
            }}
            aria-label={t("Message")}
            placeholder={t("Message")}
            rows={2}
            maxLength={2000}
          />
          <Button
            type="submit"
            size="icon"
            disabled={isPending || !text.trim() || (!token && !name.trim())}
            aria-label={t("Send")}
          >
            <SendHorizontal />
          </Button>
        </div>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </form>
    </div>
  )
}
