"use client"

import { format, parseISO } from "date-fns"
import { id as indonesian } from "date-fns/locale/id"
import { CalendarIcon, X } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useT } from "@/lib/i18n/client"

type DatePickerProps = {
  id?: string
  /** `"YYYY-MM-DD"` or `""`. */
  value: string
  onChange: (value: string) => void
  placeholder?: string
  required?: boolean
  minDate?: Date
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Pick a date",
  required = false,
  minDate,
}: DatePickerProps) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const selected = value ? parseISO(value) : undefined

  return (
    <div className="flex items-center gap-1">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            className="flex-1 justify-start font-normal data-[empty=true]:text-muted-foreground"
            data-empty={!selected}
          >
            <CalendarIcon />
            {selected
              ? format(selected, "PPP", t.locale === "id" ? { locale: indonesian } : undefined)
              : t(placeholder)}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selected}
            required={required}
            disabled={minDate ? { before: minDate } : undefined}
            defaultMonth={selected && minDate && selected < minDate ? minDate : selected}
            onSelect={(date: Date | undefined) => {
              onChange(date ? format(date, "yyyy-MM-dd") : "")
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
      {value && !required ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onChange("")}
          aria-label={t("Clear date")}
        >
          <X />
        </Button>
      ) : null}
    </div>
  )
}
