"use client"

import { cn } from "cn"
import {
  CheckIcon,
  InfoIcon,
  Loader2Icon,
  type LucideIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { AiEye, type AiMood } from "@/components/shared/ai-eye"

/** How long a popup stays; the countdown bar in `globals.css` runs for the same time. */
const DURATION = 3000

/** The assistant's face reacting to the news, with the status sign pinned to its corner. */
function Face({ mood, sign: Sign, spin }: { mood?: AiMood; sign: LucideIcon; spin?: boolean }) {
  return (
    <span className="toast-face relative">
      <AiEye face mood={mood} state={spin ? "thinking" : "blink"} className="size-20" />
      <span className="absolute -right-2 -bottom-1 grid size-8 place-items-center rounded-full border-2 border-popover bg-(--tone) text-popover">
        <Sign className={cn("size-4", spin && "animate-spin")} strokeWidth={3.5} />
      </span>
    </span>
  )
}

/** Notifications as centred popups. Call sites use `toast` from sonner as usual. */
const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="top-center"
      visibleToasts={1}
      duration={DURATION}
      icons={{
        success: <Face mood="happy" sign={CheckIcon} />,
        info: <Face sign={InfoIcon} />,
        warning: <Face mood="surprised" sign={TriangleAlertIcon} />,
        error: <Face mood="dizzy" sign={XIcon} />,
        loading: <Face sign={Loader2Icon} spin />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius-lg)",
          "--width": "22rem",
          "--toast-duration": `${DURATION}ms`,
          "--toast-icon-margin-start": "0px",
          "--toast-icon-margin-end": "0px",
          "--toast-svg-margin-start": "0px",
          "--toast-svg-margin-end": "0px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
