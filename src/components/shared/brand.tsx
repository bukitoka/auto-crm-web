import { cn } from "cn"

const BRAND_PATH =
  "M16 2c1.800 0 3.200 1 4 2.800l10 21.700c1 2.300-.400 3.500-2.500 3.500h-4c-1.500 0-2.300-.600-2.900-2l-.8-2c-.4-1-1-1.500-2-1.500h-3.600c-1 0-1.600.5-2 1.500l-.8 2c-.6 1.400-1.400 2-2.9 2h-4c-2.100 0-3.500-1.200-2.500-3.500l10-21.700C12.800 3 14.200 2 16 2ZM12.8 14h.5c1.34 0 2 .66 2 2v2.5c0 1.34-.66 2-2 2h-.5c-1.34 0-2-.66-2-2V16c0-1.34.66-2 2-2ZM18.7 14h.5c1.34 0 2 .66 2 2v2.5c0 1.34-.66 2-2 2h-.5c-1.34 0-2-.66-2-2V16c0-1.34.66-2 2-2Z"

/** The A of Auto CRM with the assistant's eyes cut out, so it works on any background. Matches `public/logo.svg`. */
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
