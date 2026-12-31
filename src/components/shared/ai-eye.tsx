import { cn } from "cn"
import type { ComponentProps } from "react"

type AiEyeProps = ComponentProps<"svg"> & {
  /**
   * `blink` for a resting assistant, `watch` while it waits for a first question (glances
   * around and smiles now and then), `thinking` while it works.
   */
  state?: "still" | "blink" | "watch" | "thinking"
  /** Puts the eyes on the robot's dark screen, for the assistant itself. */
  face?: boolean
}

const eye = { y: 7, width: 8.5, height: 10, rx: 3.4 }
const smile = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round" as const,
}

const open = [<rect key="l" x="2" {...eye} />, <rect key="r" x="13.5" {...eye} />]
const smiling = [
  <path key="l" d="M3.2 14C4.1 8.7 8.4 8.7 9.3 14" {...smile} />,
  <path key="r" d="M14.7 14C15.6 8.7 19.9 8.7 20.8 14" {...smile} />,
]

/** The assistant: a small robot's two eyes. Decorative. */
export function AiEye({ state = "still", face = false, className, ...props }: AiEyeProps) {
  const [left, right] = open

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      data-eye={state}
      className={cn("size-5 shrink-0", state !== "still" && `ai-eye-${state}`, className)}
      {...props}
    >
      {face ? <rect width="24" height="21" y="1.5" rx="8" className="fill-ai-screen" /> : null}
      <g
        className={face ? "text-ai-glow" : undefined}
        transform={face ? "translate(3.6 3.6) scale(0.7)" : undefined}
      >
        <g className="ai-eyes">
          <g className="ai-eye-open">
            <g className="ai-eye-left">{left}</g>
            <g className="ai-eye-right">{right}</g>
          </g>
          {state === "watch" ? <g className="ai-eye-smile">{smiling}</g> : null}
        </g>
      </g>
    </svg>
  )
}
