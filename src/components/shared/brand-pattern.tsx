import { cn } from "cn"
import { useId } from "react"

/**
 * The assistant's eyes and the brand A, scattered as a faint backdrop. It fades out towards
 * the left, where the text sits. Decorative only.
 */
export function BrandPattern({
  colorful = false,
  className,
}: {
  colorful?: boolean
  className?: string
}) {
  const id = useId()
  const tone = (name: string) => (colorful ? `var(--series-${name})` : "var(--primary)")

  return (
    <svg
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-y-0 right-0 h-full w-full opacity-25 sm:w-3/4 dark:opacity-45",
        "[mask-image:linear-gradient(to_left,black,transparent)]",
        className,
      )}
    >
      <defs>
        <pattern
          id={id}
          width="132"
          height="96"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-12)"
        >
          {/* Two eyes, resting */}
          <g fill={tone("blue")}>
            <rect x="10" y="12" width="9" height="11" rx="3.5" />
            <rect x="23" y="12" width="9" height="11" rx="3.5" />
          </g>
          {/* Two eyes, smiling */}
          <path
            d="M78 24c1-7 8-7 9 0M92 24c1-7 8-7 9 0"
            fill="none"
            stroke={tone("violet")}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* The A */}
          <path
            d="M50 54c2 0 3 1 4 3l8 17c1 2 0 4-2 4h-4l-2-4c-1-2-7-2-8 0l-2 4h-4c-2 0-3-2-2-4l8-17c1-2 2-3 4-3Z"
            fill={tone("emerald")}
          />
          {/* Eyes squinting */}
          <g fill={tone("orange")}>
            <rect x="100" y="68" width="10" height="5" rx="2.5" />
            <rect x="114" y="68" width="10" height="5" rx="2.5" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
