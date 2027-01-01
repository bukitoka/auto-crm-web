import { cn } from "cn"
import { useId } from "react"

/**
 * The assistant's eyes and the brand robot, scattered as a faint backdrop. It fades out towards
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
          {/* The robot mark: head, eyes, feet */}
          <path
            transform="translate(40 52) scale(.75)"
            fillRule="evenodd"
            d="M10 2h12a8 8 0 0 1 8 8v5a8 8 0 0 1-8 8h-12a8 8 0 0 1-8-8v-5a8 8 0 0 1 8-8ZM10 6h12a5 5 0 0 1 5 5v3a5 5 0 0 1-5 5h-12a5 5 0 0 1-5-5v-3a5 5 0 0 1 5-5ZM8 14a3.5 4.5 0 0 1 7 0a1.25 1.25 0 0 1-2.5 0a1 2 0 0 0-2 0a1.25 1.25 0 0 1-2.5 0ZM17 14a3.5 4.5 0 0 1 7 0a1.25 1.25 0 0 1-2.5 0a1 2 0 0 0-2 0a1.25 1.25 0 0 1-2.5 0ZM9 25h3a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2ZM20 25h3a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2Z"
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
