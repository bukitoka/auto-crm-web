import { cn } from "cn"
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Illustration, type IllustrationKind } from "./illustration"

type EmptyStateProps = {
  title: ReactNode
  kind?: IllustrationKind
  /** What the missing thing is, shown as a badge on the illustration. */
  icon?: LucideIcon
  description?: string
  action?: ReactNode
  /** For inside a card, list or column: smaller, without the dashed border. */
  compact?: boolean
  className?: string
}

export function EmptyState({
  title,
  kind = "empty",
  icon: Icon,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <Empty className={cn(compact ? "gap-2 p-4" : "border border-dashed", className)}>
      <EmptyHeader>
        <div className="relative mb-1">
          <Illustration kind={kind} className={compact ? "w-20" : "w-36"} />
          {Icon ? (
            <span className="absolute -right-1 bottom-0 flex size-7 items-center justify-center rounded-full border bg-card text-primary">
              <Icon aria-hidden className="size-4" />
            </span>
          ) : null}
        </div>
        <EmptyTitle
          className={
            compact && !description ? "font-sans font-normal text-muted-foreground" : undefined
          }
        >
          {title}
        </EmptyTitle>
        {description ? <EmptyDescription>{description}</EmptyDescription> : null}
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  )
}
