"use client"

import { cn } from "cn"
import { type ComponentProps, useCallback, useEffect, useRef, useState } from "react"
import { useT } from "@/lib/i18n/client"
import { AiEye, type AiMood } from "./ai-eye"

const BORED_AFTER = 20_000
const SLEEPY_AFTER = 45_000
const REACTION = 1_600
/** What it does when poked, in turn. */
const TRICKS: AiMood[] = ["wink", "love", "surprised", "dizzy", "excited"]

const stillPreferred = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

/**
 * The assistant's face with a life of its own: it follows the pointer, watches you type, gets bored
 * and then sleepy when nothing happens, and wakes with a start. With `pokeable` it also does a
 * trick when clicked.
 */
export function LivelyEye({
  pokeable = false,
  className,
  state = "watch",
  ...props
}: ComponentProps<typeof AiEye> & { pokeable?: boolean }) {
  const t = useT()
  const [idle, setIdle] = useState<AiMood>()
  const [reaction, setReaction] = useState<AiMood>()
  const holder = useRef<HTMLSpanElement>(null)
  const reactionTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const asleep = useRef(false)
  const tricks = useRef(0)

  const react = useCallback((mood: AiMood, duration = REACTION) => {
    clearTimeout(reactionTimer.current)
    setReaction(mood)
    reactionTimer.current = setTimeout(() => setReaction(undefined), duration)
  }, [])

  useEffect(() => {
    if (stillPreferred()) return
    let bored: ReturnType<typeof setTimeout>
    let sleepy: ReturnType<typeof setTimeout>

    function rest() {
      clearTimeout(bored)
      clearTimeout(sleepy)
      bored = setTimeout(() => setIdle("bored"), BORED_AFTER)
      sleepy = setTimeout(() => {
        asleep.current = true
        setIdle("sleepy")
      }, SLEEPY_AFTER)
    }

    function wake() {
      if (asleep.current) react("surprised", 900)
      asleep.current = false
      setIdle(undefined)
      rest()
    }

    function look(event: PointerEvent) {
      wake()
      const box = holder.current?.getBoundingClientRect()
      if (!box) return
      const dx = event.clientX - (box.left + box.width / 2)
      const dy = event.clientY - (box.top + box.height / 2)
      // Full travel once the pointer is a few hundred pixels away.
      const clamp = (value: number) => Math.max(-1, Math.min(1, value / 300))
      holder.current?.style.setProperty("--look-x", `${(clamp(dx) * 2).toFixed(2)}px`)
      holder.current?.style.setProperty("--look-y", `${(clamp(dy) * 1.5).toFixed(2)}px`)
    }

    function typing(event: KeyboardEvent) {
      wake()
      const target = event.target as HTMLElement | null
      if (target?.matches?.("input, textarea")) react("reading")
    }

    rest()
    window.addEventListener("pointermove", look)
    window.addEventListener("pointerdown", wake)
    window.addEventListener("keydown", typing)
    return () => {
      clearTimeout(bored)
      clearTimeout(sleepy)
      clearTimeout(reactionTimer.current)
      window.removeEventListener("pointermove", look)
      window.removeEventListener("pointerdown", wake)
      window.removeEventListener("keydown", typing)
    }
  }, [react])

  const eyes = <AiEye state={state} mood={reaction ?? idle} className={className} {...props} />

  return (
    <span ref={holder} className={cn("ai-eye-follow inline-flex")}>
      {pokeable ? (
        <button
          type="button"
          aria-label={t("Poke the assistant")}
          onClick={() => react(TRICKS[tricks.current++ % TRICKS.length])}
          className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {eyes}
        </button>
      ) : (
        eyes
      )}
    </span>
  )
}
