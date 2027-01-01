import { format, formatDistanceToNow, isPast, isToday, parseISO } from "date-fns"
import { id } from "date-fns/locale/id"
import { type Locale, translate } from "./i18n"

export function formatCurrency(value: number | string | null | undefined, currency = "USD") {
  const amount = Number(value ?? 0)
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount)
  } catch {
    return `${currency} ${amount.toLocaleString("en-US")}`
  }
}

export function formatCompactCurrency(value: number | string, currency = "USD") {
  const parts = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).formatToParts(Number(value))

  // ICU versions disagree on trailing zeros: some render 15000 as "$15.0K". Drop a
  // zero fraction (and its decimal separator) so the output is the same everywhere.
  return parts
    .filter((part, index) => {
      const next = parts[index + 1]
      if (part.type === "fraction" && Number(part.value) === 0) return false
      if (part.type === "decimal" && next?.type === "fraction" && Number(next.value) === 0) {
        return false
      }
      return true
    })
    .map((part) => part.value)
    .join("")
}

const dateLocale = (locale: Locale) => (locale === "id" ? { locale: id } : undefined)

export function formatDate(value: string | null | undefined, locale: Locale = "en") {
  if (!value) return translate(locale, "Not set")
  return format(parseISO(value), locale === "id" ? "d MMM yyyy" : "MMM d, yyyy", dateLocale(locale))
}

/** "Dec 17 – Dec 31, 2026"; the first year is written only when it differs. */
export function formatDateRange(
  { start, end }: { start: string; end: string },
  locale: Locale = "en",
) {
  if (start === end) return formatDate(start, locale)
  const first =
    start.slice(0, 4) === end.slice(0, 4)
      ? format(parseISO(start), locale === "id" ? "d MMM" : "MMM d", dateLocale(locale))
      : formatDate(start, locale)
  return `${first} – ${formatDate(end, locale)}`
}

export function formatDateTime(value: string | null | undefined, locale: Locale = "en") {
  if (!value) return translate(locale, "Not set")
  const pattern = locale === "id" ? "d MMM yyyy · HH.mm" : "MMM d, yyyy · HH:mm"
  return format(parseISO(value), pattern, dateLocale(locale))
}

export function formatRelative(value: string | null | undefined, locale: Locale = "en") {
  if (!value) return translate(locale, "Not set")
  return formatDistanceToNow(parseISO(value), { addSuffix: true, ...dateLocale(locale) })
}

/** A due date is overdue when it is in the past and not today. */
export function isOverdue(value: string | null | undefined) {
  if (!value) return false
  const date = parseISO(value)
  return isPast(date) && !isToday(date)
}

/** `"YYYY-MM-DD"` for date inputs, from an ISO date or datetime. */
export function toDateInput(value: string | null | undefined) {
  return value ? value.slice(0, 10) : ""
}

export function personName(person: { first_name: string; last_name?: string | null }) {
  return [person.first_name, person.last_name].filter(Boolean).join(" ")
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}
