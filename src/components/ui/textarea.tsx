"use client"

import { cn } from "cn"
import type * as React from "react"
import { guarded } from "@/lib/input-guard"

function Textarea({
  className,
  onChangeCapture,
  onKeyDown,
  onPaste,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content max-h-72 min-h-16 w-full max-w-full min-w-0 overflow-y-auto rounded-md wrap-break-word border border-input bg-card px-4 py-2.5 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
      {...guarded("multiline", { onChangeCapture, onKeyDown, onPaste })}
    />
  )
}

export { Textarea }
