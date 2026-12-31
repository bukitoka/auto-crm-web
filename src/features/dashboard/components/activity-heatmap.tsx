import { cn } from "@/lib/utils"
import type { DayCount } from "../types"

// One hue, light to strong.
const levels = ["bg-muted", "bg-primary/30", "bg-primary/55", "bg-primary/75", "bg-primary"]

const dayLabel = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })

const plural = (count: number) => `${count} ${count === 1 ? "activity" : "activities"}`

/** Activity per day, one column per week (Monday on top). */
export function ActivityHeatmap({ data }: { data: DayCount[] }) {
  const max = Math.max(1, ...data.map((d) => d.count))
  const total = data.reduce((sum, d) => sum + d.count, 0)
  const busiest = data.reduce<DayCount | undefined>(
    (best, d) => (d.count > (best?.count ?? 0) ? d : best),
    undefined,
  )
  // Blank cells so the first day lands on its weekday.
  const offset = data.length ? (new Date(`${data[0].day}T00:00:00Z`).getUTCDay() + 6) % 7 : 0
  const summary = busiest
    ? `${plural(total)} in the last 12 weeks. Busiest day: ${dayLabel(busiest.day)} with ${busiest.count}.`
    : "No activity logged in the last 12 weeks."

  return (
    <div className="space-y-3">
      <div role="img" aria-label={summary} className="flex gap-2">
        <div aria-hidden className="grid grid-rows-7 gap-1 text-xs text-muted-foreground">
          {["Mon", "", "Wed", "", "Fri", "", "Sun"].map((name, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list with repeated blanks.
            <span key={i} className="flex items-center leading-none">
              {name}
            </span>
          ))}
        </div>
        <div className="grid min-w-0 flex-1 grid-flow-col grid-rows-7 gap-1">
          {Array.from({ length: offset }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: identical blank cells.
            <span key={i} />
          ))}
          {data.map((d) => (
            <span
              key={d.day}
              title={`${plural(d.count)} on ${dayLabel(d.day)}`}
              className={cn("h-4 rounded-sm", levels[Math.ceil((d.count / max) * 4)])}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p>{summary}</p>
        <p aria-hidden className="flex items-center gap-1">
          Less
          {levels.map((level) => (
            <span key={level} className={cn("size-3 rounded-sm", level)} />
          ))}
          More
        </p>
      </div>
    </div>
  )
}
