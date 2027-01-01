import { cn } from "cn"
import type { ReactNode } from "react"
import { T } from "@/lib/i18n/client"
import { BrandPattern } from "./brand-pattern"
import { Illustration, type IllustrationKind } from "./illustration"

type PageHeaderProps = {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  /** Turns the header into a banner with this drawing and the brand pattern. */
  art?: IllustrationKind
  /** Several colors in the banner's pattern, for overview pages. */
  colorful?: boolean
}

export function PageHeader({ title, description, actions, art, colorful }: PageHeaderProps) {
  const content = (
    // Wraps on the room the header has, not the screen: the actions move under the title as
    // soon as both no longer fit on one line.
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="flex min-w-0 flex-1 basis-80 items-center gap-4">
        {art ? <Illustration kind={art} className="hidden w-24 sm:block" /> : null}
        <div className="min-w-0 space-y-1">
          <h1
            className={cn(
              "font-heading text-2xl font-semibold tracking-tight wrap-break-word",
              art && "sm:text-3xl",
            )}
          >
            {typeof title === "string" ? <T>{title}</T> : title}
          </h1>
          {description ? (
            <p className="text-sm text-muted-foreground">
              {typeof description === "string" ? <T>{description}</T> : description}
            </p>
          ) : null}
        </div>
      </div>
      {actions ? (
        <div className="flex max-w-full min-w-0 flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  )

  if (!art) return content

  return (
    <div className="relative isolate overflow-hidden rounded-lg border bg-card px-5 py-4 sm:px-6">
      {/* Fainter, and fading out to the right, where buttons sit on top of it. */}
      <BrandPattern
        colorful={colorful}
        className={cn(
          "-z-10",
          actions &&
            "opacity-15 dark:opacity-25 [mask-image:linear-gradient(to_left,transparent,rgb(0_0_0/0.25)_30%,black_55%,transparent)]",
        )}
      />
      {content}
    </div>
  )
}
