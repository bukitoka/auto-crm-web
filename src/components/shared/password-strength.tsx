"use client"

import { cn } from "cn"
import { CircleAlert, CircleCheck, type LucideIcon, ShieldCheck, TriangleAlert } from "lucide-react"
import { useEffect, useState } from "react"
import { useT } from "@/lib/i18n/client"
import { estimatePassword, type PasswordEstimate } from "@/lib/password-strength"

type Level = {
  label: string
  icon: LucideIcon
  text: string
  bar: string
}

const weak = {
  icon: CircleAlert,
  text: "text-destructive",
  bar: "bg-destructive",
  mood: "sad" as const,
}
const levels: Level[] = [
  { ...weak, label: "Very weak" },
  { ...weak, label: "Weak" },
  { label: "Almost", icon: TriangleAlert, text: "text-warning", bar: "bg-warning" },
  { label: "Strong", icon: CircleCheck, text: "text-success", bar: "bg-success" },
  { label: "Excellent", icon: ShieldCheck, text: "text-success", bar: "bg-success" },
]

/** A live meter under a new password,. */
export function PasswordStrength({ password, about }: { password: string; about?: string[] }) {
  const t = useT()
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
    <div className="space-y-1.5">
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
          {t(level.label)}
        </span>
        <span className="text-muted-foreground">
          {t("Time to crack: {crackTime}", { crackTime: estimate.crackTime })}
        </span>
      </p>
    </div>
  )
}
