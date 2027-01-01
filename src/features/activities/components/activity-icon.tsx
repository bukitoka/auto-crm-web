import {
  CalendarClock,
  type LucideIcon,
  Mail,
  MessageCircle,
  Phone,
  StickyNote,
} from "lucide-react"
import { activitySeries, series } from "@/lib/series"
import { cn } from "@/lib/utils"
import type { ActivityType } from "../types"

const icons: Record<ActivityType, LucideIcon> = {
  note: StickyNote,
  call: Phone,
  email: Mail,
  meeting: CalendarClock,
  whatsapp: MessageCircle,
}

export function ActivityIcon({ type }: { type: ActivityType }) {
  const Icon = icons[type] ?? StickyNote
  // Solid backing so the timeline does not show through the tint.
  return (
    <span className="flex size-8 shrink-0 rounded-full bg-card ring-4 ring-background">
      <span
        className={cn(
          "flex size-full items-center justify-center rounded-full",
          series[activitySeries[type] ?? "amber"].soft,
        )}
      >
        <Icon className="size-4" />
      </span>
    </span>
  )
}
