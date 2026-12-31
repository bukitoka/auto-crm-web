import { cn } from "cn"
import type { ReactNode } from "react"

export type IllustrationKind = "empty" | "search" | "not-found" | "broken" | "locked" | "done"

const sheet = "fill-card stroke-muted-foreground/50"
const line = "stroke-muted-foreground/35"

const scenes: Record<IllustrationKind, ReactNode> = {
  // An open box with nothing in it.
  empty: (
    <>
      <path d="M32 42 60 30l28 12-28 12Z" className="fill-muted stroke-muted-foreground/50" />
      <path d="M32 42v30l28 13V54Z" className={sheet} />
      <path d="M88 42v30L60 85V54Z" className={sheet} />
      <path d="m32 42-10 10 28 13 10-11M88 42l10 10-28 13-10-11" className="stroke-primary" />
    </>
  ),
  // A page under a magnifying glass.
  search: (
    <>
      <rect x="30" y="18" width="46" height="60" rx="8" className={sheet} />
      <path d="M40 32h26M40 42h20M40 52h12" className={line} />
      <circle cx="70" cy="60" r="16" className="fill-primary/15 stroke-primary" />
      <path d="m82 72 12 12" className="stroke-primary" strokeWidth="6" />
    </>
  ),
  // A signpost: what was here is somewhere else, or gone.
  "not-found": (
    <>
      <path d="M60 22v64M46 86h28" className="stroke-muted-foreground/60" />
      <path d="M34 28h42l10 9-10 9H34Z" className="fill-primary/15 stroke-primary" />
      <path d="M86 52H44l-10 9 10 9h42Z" className={sheet} />
      <path d="M52 61h24" className={line} />
    </>
  ),
  // A page torn in two.
  broken: (
    <>
      <path d="M36 24a6 6 0 0 1 6-6h24l18 18v10l-9-5-9 8-10-8-10 8-10-5Z" className={sheet} />
      <path
        d="M36 60l10 5 10-8 10 8 9-8 9 5v16a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6Z"
        className={sheet}
      />
      <path d="M46 30h16M48 74h24" className={line} />
      <circle cx="84" cy="24" r="11" className="fill-destructive/15 stroke-destructive" />
      <path d="M84 19v5M84 29h.01" className="stroke-destructive" />
    </>
  ),
  // A ticked-off list.
  done: (
    <>
      <rect x="34" y="20" width="52" height="64" rx="9" className={sheet} />
      <rect
        x="48"
        y="14"
        width="24"
        height="12"
        rx="5"
        className="fill-muted stroke-muted-foreground/50"
      />
      <path d="m43 41 4 4 7-8M43 57l4 4 7-8M43 73l4 4 7-8" className="stroke-success" />
      <path d="M62 41h15M62 57h11M62 73h15" className={line} />
    </>
  ),
  // A closed padlock.
  locked: (
    <>
      <path d="M46 46V36a14 14 0 0 1 28 0v10" className="stroke-muted-foreground/60" />
      <rect
        x="34"
        y="46"
        width="52"
        height="38"
        rx="10"
        className="fill-primary/15 stroke-primary"
      />
      <circle cx="60" cy="61" r="4" className="stroke-primary" />
      <path d="M60 65v8" className="stroke-primary" />
    </>
  ),
}

/** Theme-aware line art for empty, missing and failed states. Decorative only. */
export function Illustration({ kind, className }: { kind: IllustrationKind; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 100"
      aria-hidden="true"
      data-illustration={kind}
      fill="none"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-auto w-32 shrink-0", className)}
    >
      <ellipse cx="60" cy="52" rx="54" ry="42" className="fill-muted/60" />
      <ellipse cx="60" cy="90" rx="34" ry="4" className="fill-foreground/10" />
      <path d="M14 30h8M18 26v8M100 66h8M104 62v8" className="stroke-primary/60" />
      {scenes[kind]}
    </svg>
  )
}
