import { cn } from "cn"
import type { ReactNode } from "react"

export type IllustrationKind =
  | "search"
  | "not-found"
  | "broken"
  | "locked"
  | "done"
  | "contact"
  | "company"
  | "deal"
  | "task"
  | "activity"
  | "chat"
  | "event"
  | "document"
  | "passkey"
  | "team"
  | "webhook"
  | "chart"
  | "workspace"
  | "settings"

const sheet = "fill-card stroke-muted-foreground/50"
const line = "stroke-muted-foreground/35"
const accent = "fill-primary/15 stroke-primary"
const soft = "fill-muted stroke-muted-foreground/50"

const scenes: Record<IllustrationKind, ReactNode> = {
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
  // A contact card with nobody on it yet.
  contact: (
    <>
      <rect x="24" y="24" width="72" height="54" rx="10" className={sheet} />
      <circle cx="44" cy="44" r="8" className={accent} />
      <path d="M31 66a13 11 0 0 1 26 0Z" className={accent} />
      <path d="M66 42h20M66 52h16M66 62h11" className={line} />
    </>
  ),
  // Office buildings.
  company: (
    <>
      <path d="M32 84V30a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v54" className={sheet} />
      <path d="M68 46h16a6 6 0 0 1 6 6v32H68Z" className={soft} />
      <path d="M41 36h6M53 36h6M41 48h6M53 48h6M41 60h6M53 60h6M76 58h6M76 70h6" className={line} />
      <path d="M44 84V74h12v10" className={accent} />
      <path d="M24 84h72" className="stroke-muted-foreground/60" />
    </>
  ),
  // A price tag and a coin.
  deal: (
    <>
      <path d="M30 22h28l30 30-28 28-30-30Z" className={sheet} />
      <circle cx="42" cy="34" r="4" className={line} />
      <path d="M48 52l12 12M56 44l12 12" className={line} />
      <circle cx="82" cy="68" r="15" className={accent} />
      <path
        d="M87 63a7 6 0 0 0-10 2c0 5 10 2 10 7a7 6 0 0 1-10 1M82 58v3M82 75v3"
        className="stroke-primary"
      />
    </>
  ),
  // A clipboard with boxes still to tick.
  task: (
    <>
      <rect x="32" y="20" width="56" height="64" rx="9" className={sheet} />
      <rect x="47" y="14" width="26" height="12" rx="5" className={soft} />
      <rect x="42" y="36" width="10" height="10" rx="3" className={accent} />
      <rect x="42" y="52" width="10" height="10" rx="3" className={sheet} />
      <rect x="42" y="68" width="10" height="10" rx="3" className={sheet} />
      <path d="M60 41h18M60 57h13M60 73h16" className={line} />
    </>
  ),
  // A timeline with its first entry waiting.
  activity: (
    <>
      <path d="M36 22v62" className="stroke-muted-foreground/60" />
      <circle cx="36" cy="30" r="7" className={accent} />
      <circle cx="36" cy="53" r="6" className={soft} />
      <circle cx="36" cy="75" r="6" className={soft} />
      <rect x="50" y="22" width="42" height="16" rx="6" className={sheet} />
      <path d="M50 53h34M50 75h24" className={line} />
    </>
  ),
  // Two speech bubbles.
  chat: (
    <>
      <path
        d="M30 24h42a8 8 0 0 1 8 8v18a8 8 0 0 1-8 8H46L32 69V58a9 9 0 0 1-10-9V32a8 8 0 0 1 8-8Z"
        className={sheet}
      />
      <path d="M34 36h32M34 46h20" className={line} />
      <path
        d="M62 62h28a7 7 0 0 1 7 7v7a7 7 0 0 1-7 7h-1v7l-10-7H62a7 7 0 0 1-7-7v-7a7 7 0 0 1 7-7Z"
        className={accent}
      />
      <path d="M67 73h.01M76 73h.01M85 73h.01" className="stroke-primary" strokeWidth="4" />
    </>
  ),
  // A calendar page with a free day.
  event: (
    <>
      <rect x="26" y="24" width="68" height="60" rx="10" className={sheet} />
      <path d="M26 42h68" className="stroke-muted-foreground/50" />
      <path d="M42 17v13M78 17v13" className="stroke-muted-foreground/60" />
      <path d="M38 55h6M57 55h6M76 55h6M38 70h6M76 70h6" className={line} />
      <rect x="51" y="62" width="18" height="15" rx="4" className={accent} />
    </>
  ),
  // A file waiting to be uploaded.
  document: (
    <>
      <path
        d="M36 24a8 8 0 0 1 8-8h24l18 18v44a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8Z"
        className={sheet}
      />
      <path d="M68 16v12a6 6 0 0 0 6 6h12" className={soft} />
      <path d="M46 36h14M46 46h28" className={line} />
      <circle cx="61" cy="66" r="13" className={accent} />
      <path d="M61 73V60M55 65l6-6 6 6" className="stroke-primary" />
    </>
  ),
  // A fingerprint beside a key.
  passkey: (
    <>
      <rect x="22" y="20" width="48" height="62" rx="14" className={sheet} />
      <path
        d="M33 47a13 13 0 0 1 26 0v6M38 66V48a8 8 0 0 1 16 0v12c0 3 1 5 3 7M46 48v14c0 4-1 7-3 10M33 56v6M53 72l-1 3"
        className="stroke-primary"
      />
      <circle cx="86" cy="42" r="12" className={accent} />
      <circle cx="86" cy="39" r="3" className="stroke-primary" />
      <path d="M86 54v28M86 70h8M86 80h6" className="stroke-primary" />
    </>
  ),
  // Two people and a free seat.
  team: (
    <>
      <circle cx="42" cy="40" r="10" className={sheet} />
      <path d="M25 76a17 17 0 0 1 34 0Z" className={sheet} />
      <circle cx="76" cy="40" r="10" className="stroke-primary" strokeDasharray="4 6" />
      <path d="M59 76a17 17 0 0 1 34 0Z" className="stroke-primary" strokeDasharray="4 6" />
      <circle cx="90" cy="24" r="10" className={accent} />
      <path d="M90 20v8M86 24h8" className="stroke-primary" />
    </>
  ),
  // Two plugs that are not connected yet.
  webhook: (
    <>
      <path d="M14 70c0-14 8-20 20-20" className="stroke-muted-foreground/60" />
      <path d="M34 38h10a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H34Z" className={sheet} />
      <path d="M52 44h8M52 56h8" className="stroke-muted-foreground/60" />
      <path d="M86 38H78a8 8 0 0 0-8 8v8a8 8 0 0 0 8 8h8Z" className={accent} />
      <path d="M86 50c12 0 20-6 20-20" className="stroke-primary" />
      <path d="M62 28l3 7M72 28l-3 7M62 74l3-7M72 74l-3-7" className={line} />
    </>
  ),
  // Axes with bars still to be filled in.
  chart: (
    <>
      <path d="M26 20v62h70" className="stroke-muted-foreground/60" />
      <rect x="36" y="58" width="12" height="24" rx="3" className={sheet} />
      <rect x="55" y="44" width="12" height="38" rx="3" className={accent} />
      <rect
        x="74"
        y="28"
        width="12"
        height="54"
        rx="3"
        className="stroke-muted-foreground/50"
        strokeDasharray="4 6"
      />
    </>
  ),
  // A desk screen with the assistant looking out of it.
  workspace: (
    <>
      <rect x="22" y="22" width="76" height="50" rx="10" className={sheet} />
      <path d="M52 72v10M68 72v10M42 84h36" className="stroke-muted-foreground/60" />
      <rect x="40" y="36" width="15" height="18" rx="6" className={accent} />
      <rect x="65" y="36" width="15" height="18" rx="6" className={accent} />
      <path d="M32 64h16M72 64h16" className={line} />
      <circle cx="96" cy="22" r="10" className={accent} />
      <path d="m91 22 4 4 7-8" className="stroke-primary" />
    </>
  ),
  // Sliders set to taste.
  settings: (
    <>
      <rect x="28" y="20" width="64" height="64" rx="12" className={sheet} />
      <path d="M40 36h40M40 52h40M40 68h40" className={line} />
      <circle cx="68" cy="36" r="6" className={accent} />
      <circle cx="50" cy="52" r="6" className={accent} />
      <circle cx="62" cy="68" r="6" className={accent} />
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
