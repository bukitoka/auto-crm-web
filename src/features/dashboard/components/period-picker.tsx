"use client"

import { format, parseISO } from "date-fns"
import { id as indonesian } from "date-fns/locale/id"
import { CalendarRange, ChevronDown } from "lucide-react"
import { useState } from "react"
import type { DateRange } from "react-day-picker"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Spinner } from "@/components/ui/spinner"
import { useSearchParamUpdater } from "@/hooks/use-search-param-updater"
import { formatDateRange } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import {
  DEFAULT_PERIOD_DAYS,
  lastDays,
  MAX_PERIOD_DAYS,
  type Period,
  periodPresets,
} from "../period"

const same = (a: Period, b: Period) => a.start === b.start && a.end === b.end

/** Chooses the period Insights reports on, kept in `?from=&to=`. */
export function PeriodPicker({ value, today }: { value: Period; today: string }) {
  const t = useT()
  const { setParams, isPending } = useSearchParamUpdater()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<DateRange>()

  const presets = periodPresets(today)
  const active = presets.find((preset) => same(preset.period, value))
  const dates = formatDateRange(value, t.locale)

  function choose(period: Period) {
    const usual = same(period, lastDays(DEFAULT_PERIOD_DAYS, today))
    setParams(usual ? { from: undefined, to: undefined } : { from: period.start, to: period.end })
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft({ from: parseISO(value.start), to: parseISO(value.end) })
        setOpen(next)
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="outline" aria-label={t("Choose period: {dates}", { dates })}>
          {isPending ? <Spinner /> : <CalendarRange aria-hidden />}
          {active ? t(active.label) : dates}
          <ChevronDown aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto max-w-[calc(100vw-2rem)] sm:flex-row">
        <ul className="grid grid-cols-2 content-start gap-1 sm:grid-cols-1">
          {presets.map((preset) => (
            <li key={preset.label}>
              <Button
                variant={preset === active ? "secondary" : "ghost"}
                size="sm"
                aria-pressed={preset === active}
                className="w-full justify-start"
                onClick={() => choose(preset.period)}
              >
                {t(preset.label)}
              </Button>
            </li>
          ))}
        </ul>
        <div className="flex flex-col items-center gap-2 border-t pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2">
          <Calendar
            mode="range"
            selected={draft}
            // A click on a finished range starts a new one instead of stretching it.
            onSelect={(next, day) =>
              setDraft(draft?.from && draft.to ? { from: day, to: undefined } : next)
            }
            defaultMonth={parseISO(value.end)}
            disabled={{ after: parseISO(today) }}
            max={MAX_PERIOD_DAYS - 1}
            locale={t.locale === "id" ? indonesian : undefined}
          />
          <Button
            size="sm"
            className="w-full"
            disabled={!draft?.from}
            onClick={() => {
              if (!draft?.from) return
              choose({
                start: format(draft.from, "yyyy-MM-dd"),
                end: format(draft.to ?? draft.from, "yyyy-MM-dd"),
              })
            }}
          >
            {t("Show this period")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
