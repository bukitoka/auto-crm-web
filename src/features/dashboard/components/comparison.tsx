"use client"

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react"
import { formatCompactCurrency } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import { cn } from "@/lib/utils"
import { compareValues } from "../comparison"

export type ValueKind = "count" | "money" | "rate"

const formats: Record<ValueKind, (value: number) => string> = {
  count: (value) => String(value),
  money: (value) => formatCompactCurrency(value),
  rate: (value) => `${Math.round(value * 100)}%`,
}

const icons = { up: ArrowUpRight, down: ArrowDownRight }

/** A figure's movement against the period before: "+12% vs $4K". */
export function Delta({
  current,
  previous,
  kind = "count",
  label,
  invert = false,
  onTile = false,
  className,
}: {
  current: number | null
  previous: number | null
  kind?: ValueKind
  /** What the figure is, where the surroundings don't already say. */
  label?: string
  /** A rise is bad news (lost deals). */
  invert?: boolean
  /** On a filled tile, where status colors wouldn't read. */
  onTile?: boolean
  className?: string
}) {
  const t = useT()
  const change = compareValues(current, previous, { rate: kind === "rate" })
  const Icon =
    change.direction === "up" || change.direction === "down" ? icons[change.direction] : Minus

  let text: string
  if (change.direction === "unknown") {
    text = previous === null ? t("No earlier data") : t("Nothing to compare")
  } else if (change.direction === "same") {
    text = t("No change")
  } else if (change.direction === "from-zero") {
    text = t("Up from zero")
  } else {
    const size = change.size < 0.5 ? "<1" : String(Math.round(change.size))
    const amount = kind === "rate" ? t("{value} pts", { value: size }) : `${size}%`
    text = `${change.direction === "up" ? "+" : "−"}${amount}`
  }

  const moved = change.direction === "up" || change.direction === "down"
  const good = change.direction === (invert ? "down" : "up")
  const tone = onTile
    ? "bg-white/15"
    : change.direction === "from-zero"
      ? invert
        ? "text-destructive"
        : "text-success"
      : !moved
        ? "text-muted-foreground"
        : good
          ? "text-success"
          : "text-destructive"
  const value = previous === null ? null : formats[kind](previous)

  return (
    <p className={cn("flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs", className)}>
      {label ? <span className="font-medium">{label}</span> : null}
      <span
        className={cn(
          "inline-flex items-center gap-0.5 font-semibold tabular-nums",
          onTile && "rounded-full px-1.5",
          tone,
        )}
      >
        <Icon aria-hidden className="size-3.5" />
        {text}
      </span>
      {value === null ? null : (
        <span className={cn("tabular-nums", !onTile && "text-muted-foreground")}>
          {t("vs {value}", { value })}
        </span>
      )}
    </p>
  )
}
