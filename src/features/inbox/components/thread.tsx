"use client"

import { ArrowLeft, Check, Clock, PanelRight, RotateCcw } from "lucide-react"
import { type ReactNode, useEffect, useRef } from "react"
import { ComboboxSelect, type Option } from "@/components/shared/combobox-select"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useT } from "@/lib/i18n/client"
import { cn } from "@/lib/utils"
import { replyWindowClosed, timeAgo } from "../inbox"
import type { Conversation, Status } from "../types"
import { Composer } from "./composer"
import { CustomerPanel } from "./customer-panel"

export function Thread({
  conversation,
  teammates,
  readOnly,
  contactAction,
  now,
  onBack,
  onAssign,
  onStatus,
  onSend,
  className,
}: {
  conversation: Conversation
  teammates: Option[]
  readOnly: boolean
  contactAction?: ReactNode
  now: number
  onBack: () => void
  onAssign: (name: string | null) => void
  onStatus: (status: Status) => void
  onSend: (from: "us" | "note", text: string) => void
  className?: string
}) {
  const t = useT()
  const open = conversation.status === "open"
  const viewport = useRef<HTMLDivElement>(null)
  const count = conversation.messages.length

  // Open at the newest message, and stay there as replies are added.
  // biome-ignore lint/correctness/useExhaustiveDependencies: these say when to scroll
  useEffect(() => {
    if (viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight
  }, [conversation.id, count])

  return (
    <div className={cn("flex min-h-0 min-w-0 flex-col", className)}>
      <div className="flex flex-wrap items-center gap-2 border-b p-3">
        <Button
          variant="ghost"
          size="icon-sm"
          className="lg:hidden"
          onClick={onBack}
          aria-label={t("Back to conversations")}
        >
          <ArrowLeft />
        </Button>
        <h2 className="mr-auto min-w-0 truncate font-semibold">{conversation.customer.name}</h2>
        {readOnly ? null : (
          <>
            <ComboboxSelect
              options={teammates}
              value={conversation.assignee ?? ""}
              onChange={(name) => onAssign(name || null)}
              placeholder={t("Unassigned")}
              aria-label={t("Assignee")}
              clearable
              className="w-44"
            />
            {open ? (
              <>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onStatus("snoozed")}
                  aria-label={t("Snooze")}
                >
                  <Clock />
                </Button>
                <Button variant="outline" size="sm" onClick={() => onStatus("closed")}>
                  <Check />
                  {t("Close")}
                </Button>
              </>
            ) : (
              <Button variant="outline" size="sm" onClick={() => onStatus("open")}>
                <RotateCcw />
                {t("Reopen")}
              </Button>
            )}
          </>
        )}
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="xl:hidden"
              aria-label={t("Customer details")}
            >
              <PanelRight />
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>{t("Customer details")}</SheetTitle>
            </SheetHeader>
            <CustomerPanel conversation={conversation} action={contactAction} />
          </SheetContent>
        </Sheet>
      </div>
      <ScrollArea className="min-h-0 flex-1" viewportRef={viewport}>
        <ul className="space-y-3 p-4">
          {conversation.messages.map((message) => (
            <li
              key={message.id}
              className={cn(
                "flex flex-col gap-1",
                message.from === "them" ? "items-start" : "items-end",
              )}
            >
              <p
                className={cn(
                  "max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap wrap-break-word",
                  message.from === "them" && "bg-muted",
                  message.from === "us" && "bg-primary text-primary-foreground",
                  message.from === "note" && "bg-warning/10",
                )}
              >
                {message.text}
              </p>
              <span className="text-xs text-muted-foreground">
                {message.from === "note" ? `${t("Note")} · ` : ""}
                {message.author ? `${message.author} · ` : ""}
                {timeAgo(message.at, now)}
              </span>
            </li>
          ))}
        </ul>
      </ScrollArea>
      {readOnly ? null : (
        <Composer
          // A half-typed reply must not follow you to another customer.
          key={conversation.id}
          windowClosed={replyWindowClosed(conversation, now)}
          onSend={onSend}
        />
      )}
    </div>
  )
}
