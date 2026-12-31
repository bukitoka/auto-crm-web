import { cn } from "cn"

/** The circled A on its own. Matches `public/logo.svg`. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      className={cn("size-8 shrink-0 text-primary", className)}
    >
      <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2" />
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M8 24 14.5 8Q16 5 17.5 8L24 24h-4l-1.5-3.5h-5L12 24ZM12.8 15.5Q16 11.3 19.2 15.5 16 19.7 12.8 15.5ZM16 14.1a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 1 0 0-2.8Z"
      />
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
