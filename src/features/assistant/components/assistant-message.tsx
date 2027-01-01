import {
  ArrowUpRight,
  CircleCheck,
  FilePen,
  Gauge,
  ListPlus,
  type LucideIcon,
  MessageSquareText,
  MoveRight,
  Send,
} from "lucide-react"
import Link from "next/link"
import { AiEye } from "@/components/shared/ai-eye"
import { LivelyEye } from "@/components/shared/lively-eye"
import { useT } from "@/lib/i18n/client"
import { cn } from "@/lib/utils"
import { actionHref } from "../context"
import type { AssistantAction, AssistantBlock, ChatMessage } from "../types"
import { AssistantBlocks } from "./assistant-blocks"
import { AttachmentChip } from "./attachment-chip"

const ACTION_ICONS: Record<AssistantAction["kind"], LucideIcon> = {
  created: ListPlus,
  updated: FilePen,
  completed: CircleCheck,
  logged: MessageSquareText,
  moved: MoveRight,
  sent: Send,
  scored: Gauge,
}

function ActionLink({ action, onNavigate }: { action: AssistantAction; onNavigate?: () => void }) {
  const Icon = ACTION_ICONS[action.kind]
  return (
    <Link
      href={actionHref(action)}
      onClick={onNavigate}
      className="group flex items-center gap-2 rounded-md border bg-card px-3 py-2 text-xs transition-colors hover:border-primary/50"
    >
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
        <Icon className="size-3.5" />
      </span>
      <span className="min-w-0 flex-1 truncate font-medium">{action.label}</span>
      <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  )
}

type MessageProps = {
  role: "user" | "assistant"
  content: string
  actions?: AssistantAction[]
  blocks?: AssistantBlock[]
  attachments?: ChatMessage["attachments"]
  onNavigate?: () => void
  /** The reply just arrived in this conversation, so its face is animated. */
  live?: boolean
}

/** Assistant replies show charts and tables and link to the records they changed. */
export function AssistantMessage({
  role,
  content,
  actions = [],
  blocks = [],
  attachments = [],
  onNavigate,
  live = false,
}: MessageProps) {
  const isUser = role === "user"
  // Chats saved before the API guaranteed a reply can hold an empty answer.
  const isBlank = !isUser && !content.trim() && blocks.length === 0 && actions.length === 0
  const text = isBlank ? "No answer was returned for this message." : content
  return (
    <div className={cn("flex gap-2.5", isUser && "justify-end")}>
      {isUser ? null : live ? (
        <LivelyEye face state="blink" className="mt-1 size-8" />
      ) : (
        <AiEye face className="mt-1 size-8" />
      )}
      <div
        className={cn("flex min-w-0 flex-col gap-2", isUser ? "max-w-[85%] items-end" : "w-full")}
      >
        {attachments.length > 0 ? (
          <div className="flex flex-wrap justify-end gap-1.5">
            {attachments.map((file) => (
              <AttachmentChip key={file.name} name={file.name} />
            ))}
          </div>
        ) : null}
        {text ? (
          <div
            className={cn(
              "rounded-lg px-3.5 py-2.5 text-sm leading-relaxed wrap-break-word whitespace-pre-wrap",
              isUser
                ? "rounded-br-sm bg-primary text-primary-foreground"
                : "rounded-tl-sm border bg-card text-card-foreground",
            )}
          >
            {text}
          </div>
        ) : null}
        {blocks.length > 0 ? <AssistantBlocks blocks={blocks} onNavigate={onNavigate} /> : null}
        {actions.length > 0 ? (
          <div className="flex w-full flex-col gap-1.5">
            {actions.map((action) => (
              <ActionLink
                key={`${action.kind}-${action.entity_id}`}
                action={action}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function AssistantThinking() {
  const t = useT()
  return (
    <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
      <AiEye face state="thinking" className="size-8" />
      {t("Working on it…")}
    </div>
  )
}
