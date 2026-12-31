import { cn } from "cn"
import type { ReactNode } from "react"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { BrandPattern } from "./brand-pattern"
import { Illustration, type IllustrationKind } from "./illustration"

type EmptyStateProps = {
  title: ReactNode
  /** What is missing, so the drawing matches it. */
  kind: IllustrationKind
  description?: string
  action?: ReactNode
  /** For inside a card, list or column: smaller, without the dashed border. */
  compact?: boolean
  className?: string
}

export function EmptyState({
  title,
  kind,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <Empty
      className={cn(
        compact ? "gap-2 p-4" : "relative isolate overflow-hidden border border-dashed",
        className,
      )}
    >
      {compact ? null : (
        <BrandPattern className="-z-10 sm:w-full [mask-image:radial-gradient(ellipse_at_center,transparent_30%,black)]" />
      )}
      <EmptyHeader>
        <Illustration kind={kind} className={cn("mb-1", compact ? "w-20" : "w-36")} />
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
