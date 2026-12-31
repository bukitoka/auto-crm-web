import { cn } from "cn"
import { type ComponentProps, type ReactNode, useId } from "react"

export type AiMood =
  "happy" | "excited" | "love" | "wink" | "surprised" | "dizzy" | "bored" | "sleepy" | "reading"

type AiEyeProps = ComponentProps<"svg"> & {
  /** A passing feeling that replaces the usual eyes. */
  mood?: AiMood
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

const mix = (color: string, with_: "white" | "black", amount: number) =>
  `color-mix(in oklab, var(${color}), ${with_} ${amount}%)`

const line = { ...smile, strokeWidth: 2.6 }
const arc = (x: number) => `M${x + 1.2} 14C${x + 2.1} 8.7 ${x + 6.4} 8.7 ${x + 7.3} 14`
const heart = (x: number) =>
  `M${x + 4.25} 17C${x - 1} 13.5 ${x - 0.2} 7.6 ${x + 2.4} 7.6c1 0 1.6 .6 1.85 1.3C${x + 4.5} 8.2 ${x + 5.1} 7.6 ${x + 6.1} 7.6c2.6 0 3.4 5.9 -1.85 9.4Z`
const cross = (x: number) => `M${x + 1.8} 9.5l5 5M${x + 6.8} 9.5l-5 5`

/** Both eyes (and any extras) for a mood, as [left, right, extra]. */
function moodEyes(mood: AiMood): [ReactNode, ReactNode, ReactNode?] {
  const both = (draw: (x: number) => ReactNode): [ReactNode, ReactNode] => [draw(2), draw(13.5)]
  switch (mood) {
    case "happy":
      return both((x) => <path d={arc(x)} {...smile} />)
    case "excited":
      return [
        ...both((x) => <path d={arc(x)} {...smile} />),
        <path
          key="spark"
          className="ai-eye-extra"
          d="M12 1.5v3M20.5 2.5l-2 2.2M3.5 2.5l2 2.2"
          {...line}
          strokeWidth={1.6}
        />,
      ]
    case "love":
      return both((x) => <path d={heart(x)} />)
    case "wink":
      return [<rect key="l" x="2" {...eye} />, <path key="r" d={arc(13.5)} {...smile} />]
    case "surprised":
      return both((x) => <circle cx={x + 4.25} cy="12" r="5" />)
    case "dizzy":
      return both((x) => <path d={cross(x)} {...line} />)
    case "bored":
      return both((x) => <rect x={x} y="11.5" width="8.5" height="5" rx="2.4" />)
    case "sleepy":
      return [
        ...both((x) => <rect x={x} y="13" width="8.5" height="2.8" rx="1.4" />),
        <path
          key="z"
          className="ai-eye-extra"
          d="M16.5 3h3.5l-3.5 4h3.5M11.5 6.5H14l-2.5 3H14"
          {...line}
          strokeWidth={1.3}
        />,
      ]
    case "reading":
      return both((x) => <rect x={x + 0.6} y="11" width="7.3" height="7.5" rx="3" />)
  }
}

/** The robot's head as a glossy 3D block: a darker side below, a face lit from above, a glint. */
function Head({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-face`} cx="0.35" cy="0.2" r="0.95">
          <stop offset="0" style={{ stopColor: mix("--color-ai-screen", "white", 32) }} />
          <stop offset="0.55" style={{ stopColor: mix("--color-ai-screen", "white", 9) }} />
          <stop offset="1" style={{ stopColor: "var(--color-ai-screen)" }} />
        </radialGradient>
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.6" style={{ stopColor: mix("--color-ai-screen", "white", 22) }} />
          <stop offset="1" style={{ stopColor: mix("--color-ai-screen", "black", 30) }} />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="white" stopOpacity="0.05" />
          <stop offset="1" style={{ stopColor: "var(--color-ai-glow)", stopOpacity: 0.45 }} />
        </linearGradient>
        <linearGradient id={`${id}-glint`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.3" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={`${id}-eye`}
          x1="0"
          y1="7"
          x2="0"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" style={{ stopColor: mix("--color-ai-glow", "white", 70) }} />
          <stop offset="1" style={{ stopColor: "var(--color-ai-glow)" }} />
        </linearGradient>
      </defs>
      <rect width="24" height="21" y="2.6" rx="8.5" fill={`url(#${id}-side)`} />
      <rect width="24" height="20.6" y="0.6" rx="8.5" fill={`url(#${id}-face)`} />
      <rect
        x="0.25"
        y="0.85"
        width="23.5"
        height="20.1"
        rx="8.25"
        fill="none"
        stroke={`url(#${id}-rim)`}
        strokeWidth="0.5"
      />
      <rect x="4" y="1.8" width="16" height="6" rx="3" fill={`url(#${id}-glint)`} />
    </>
  )
}

/** The assistant: a small robot's two eyes. Decorative. */
export function AiEye({ state = "still", mood, face = false, className, ...props }: AiEyeProps) {
  const [left, right, extra] = mood ? moodEyes(mood) : open
  const id = useId()

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      data-eye={state}
      data-mood={mood}
      className={cn(
        "ai-eye size-5 shrink-0",
        // A mood has its own movement; the resting animations would fight it.
        mood ? `ai-mood-${mood}` : state !== "still" && `ai-eye-${state}`,
        className,
      )}
      {...props}
    >
      {face ? <Head id={id} /> : null}
      <g
        className={face ? "text-ai-glow" : undefined}
        fill={face ? `url(#${id}-eye)` : undefined}
        transform={face ? "translate(3.6 2.7) scale(0.7)" : undefined}
      >
        {/* Moved by `LivelyEye` so the eyes can follow the pointer. */}
        <g className="ai-eyes-follow">
          <g className="ai-eyes">
            <g className="ai-eye-open">
              <g className="ai-eye-left">{left}</g>
              <g className="ai-eye-right">{right}</g>
            </g>
            {state === "watch" && !mood ? <g className="ai-eye-smile">{smiling}</g> : null}
            {extra}
          </g>
        </g>
      </g>
    </svg>
  )
}
