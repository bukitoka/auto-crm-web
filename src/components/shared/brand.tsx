import { cn } from "cn"

const BRAND_PATH =
  "M10 2h12a8 8 0 0 1 8 8v5a8 8 0 0 1-8 8h-12a8 8 0 0 1-8-8v-5a8 8 0 0 1 8-8ZM10 6h12a5 5 0 0 1 5 5v3a5 5 0 0 1-5 5h-12a5 5 0 0 1-5-5v-3a5 5 0 0 1 5-5ZM8 14a3.5 4.5 0 0 1 7 0a1.25 1.25 0 0 1-2.5 0a1 2 0 0 0-2 0a1.25 1.25 0 0 1-2.5 0ZM17 14a3.5 4.5 0 0 1 7 0a1.25 1.25 0 0 1-2.5 0a1 2 0 0 0-2 0a1.25 1.25 0 0 1-2.5 0ZM9 25h3a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2ZM20 25h3a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2Z"

/** The Auto CRM robot: a screen face with the assistant's happy eyes, on two feet. Matches `public/logo.svg`. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="currentColor"
      className={cn("size-8 shrink-0 text-primary", className)}
    >
      <path fillRule="evenodd" d={BRAND_PATH} />
    </svg>
  )
}

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2.5", className)}>
      <BrandMark />
      <span className="truncate text-base font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
        Auto CRM
      </span>
    </span>
  )
}
