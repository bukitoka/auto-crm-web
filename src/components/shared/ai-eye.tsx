import { cn } from "cn"
import type { ComponentProps } from "react"

type AiEyeProps = ComponentProps<"svg"> & {
  /**
   * `blink` for a resting assistant, `watch` while it waits for a first question (the pupil
   * looks around slowly), `thinking` while it works (the same, faster).
   */
  state?: "still" | "blink" | "watch" | "thinking"
}

/** The assistant's icon: an outline of the eye in the Auto CRM mark. Decorative. */
export function AiEye({ state = "still", className, ...props }: AiEyeProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
      data-eye={state}
      className={cn("size-5 shrink-0", state !== "still" && `ai-eye-${state}`, className)}
      {...props}
    >
      <g className="ai-eye-lid">
        <path d="M2 12Q12 1 22 12 12 23 2 12Z" />
        <circle
          className="ai-eye-pupil"
          cx="12"
          cy="12"
          r="2.8"
          fill="currentColor"
          stroke="none"
        />
      </g>
    </svg>
  )
}
