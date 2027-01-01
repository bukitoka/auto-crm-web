import { cn } from "cn"
import type { ReactNode } from "react"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { T } from "@/lib/i18n/client"
import { Illustration, type IllustrationKind } from "./illustration"

type EmptyStateProps = {
  title: ReactNode
  /** What is missing, so the drawing matches it. */
  kind: IllustrationKind
  description?: string
  action?: ReactNode
  /** For inside a card, list or column: smaller, without the dashed border. */
  compact?: boolean
  /** No box around it: for error pages. */
  plain?: boolean
  className?: string
}

export function EmptyState({
  title,
  kind,
  description,
  action,
  compact = false,
  plain = false,
  className,
}: EmptyStateProps) {
  return (
    <Empty
      className={cn(
        compact && "gap-2 p-4",
        plain && "min-h-[60svh]",
        !compact && !plain && "border border-dashed",
        className,
      )}
    >
      <EmptyHeader>
        <Illustration kind={kind} className={cn("mb-1", compact ? "w-20" : "w-36")} />
        <EmptyTitle
          className={
            compact && !description ? "font-sans font-normal text-muted-foreground" : undefined
          }
        >
          {typeof title === "string" ? <T>{title}</T> : title}
        </EmptyTitle>
        {description ? <EmptyDescription>{description}</EmptyDescription> : null}
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  )
}
