"use client"

import { cn } from "cn"
import { CircleAlert, CircleCheck, type LucideIcon, ShieldCheck, TriangleAlert } from "lucide-react"
import { useEffect, useState } from "react"
import { estimatePassword, type PasswordEstimate } from "@/lib/password-strength"
import { AiEye } from "./ai-eye"

type Level = { label: string; icon: LucideIcon; text: string; bar: string; lid: number }

// `lid` is how far the eye opens: shut tight on a weak password, wide on a great one.
const weak = { icon: CircleAlert, text: "text-destructive", bar: "bg-destructive" }
const levels: Level[] = [
  { ...weak, label: "Very weak", lid: 0.15 },
  { ...weak, label: "Weak", lid: 0.35 },
  { label: "Almost", icon: TriangleAlert, text: "text-warning", bar: "bg-warning", lid: 0.6 },
  { label: "Strong", icon: CircleCheck, text: "text-success", bar: "bg-success", lid: 0.85 },
  { label: "Excellent", icon: ShieldCheck, text: "text-success", bar: "bg-success", lid: 1 },
]

/** A live meter under a new password, watched by the brand eye. */
export function PasswordStrength({ password, about }: { password: string; about?: string[] }) {
  const [estimate, setEstimate] = useState<PasswordEstimate | null>(null)
  const aboutKey = about?.join("\n") ?? ""

  useEffect(() => {
    let current = true
    if (!password) setEstimate(null)
    else
      estimatePassword(password, aboutKey.split("\n")).then((result) => {
        if (current) setEstimate(result)
      })
    return () => {
      current = false
    }
  }, [password, aboutKey])

  if (!password || !estimate) return null
  const level = levels[estimate.score] as Level
  const Icon = level.icon

  return (
    <div className="flex items-center gap-3">
      <AiEye
        state={estimate.score === 4 ? "watch" : "still"}
        className={cn("size-9 transition-transform motion-reduce:transition-none", level.text)}
        style={{ transform: `scaleY(${level.lid})` }}
      />
      <div className="flex-1 space-y-1.5">
        <div className="grid grid-cols-4 gap-1" aria-hidden="true">
          {[1, 2, 3, 4].map((step) => (
            <span
              key={step}
              className={cn(
                "h-1.5 rounded-full transition-colors motion-reduce:transition-none",
                step <= Math.max(estimate.score, 1) ? level.bar : "bg-muted",
              )}
            />
          ))}
        </div>
        <p className="flex flex-wrap items-center justify-between gap-x-3 text-xs" role="status">
          <span className={cn("flex items-center gap-1 font-medium", level.text)}>
            <Icon className="size-3.5" aria-hidden="true" />
            {level.label}
          </span>
          <span className="text-muted-foreground">Time to crack: {estimate.crackTime}</span>
        </p>
      </div>
    </div>
  )
}
