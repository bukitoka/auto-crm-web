import { parseISO } from "date-fns"
import { z } from "zod"
import { recordLinksSchema } from "@/features/workspace/record-input"
import { freeText, label, text } from "@/lib/validation"

export const eventColorNames = ["teal", "blue", "amber", "violet", "rose"] as const

const title = text(label, 200, "Enter an event title.")

/** What the save action accepts; mirrors the API's `EventInput`. */
export const eventInputSchema = z
  .object({
    ...recordLinksSchema.shape,
    title,
    color: z.enum(eventColorNames).optional(),
    notes: text(freeText, 4000).nullable(),
    starts_at: z.iso.datetime({ offset: true }),
    ends_at: z.iso.datetime({ offset: true }),
  })
  .partial({ contact_id: true, company_id: true, deal_id: true })
  .refine((event) => Date.parse(event.ends_at) > Date.parse(event.starts_at), {
    path: ["ends_at"],
    message: "End time must be after start time.",
  })
  .refine(
    (event) => [event.contact_id, event.company_id, event.deal_id].filter(Boolean).length <= 1,
    "Select one linked CRM record",
  )

/**
 * The dialog's values; `start` and `end` are local `yyyy-MM-dd'T'HH:mm` strings.
 * `original` is the event being edited: a time left as it was may stay in the past.
 */
export function eventFormSchema(original?: {
  start: string
  end: string
  startsAt: Date
  endsAt: Date
}) {
  return z
    .object({
      title,
      color: z.enum(eventColorNames),
      notes: text(freeText, 4000),
      start: z.string(),
      end: z.string(),
      links: recordLinksSchema,
    })
    .superRefine((values, context) => {
      const now = new Date()
      const sameStart = original !== undefined && values.start === original.start
      const sameEnd = original !== undefined && values.end === original.end
      const start = sameStart ? original.startsAt : parseISO(values.start)
      const end = sameEnd ? original.endsAt : parseISO(values.end)
      const fail = (path: "start" | "end", message: string) =>
        context.addIssue({ code: "custom", path: [path], message })

      if (!sameStart && start <= now) fail("start", "Start time must be in the future.")
      if (!sameEnd && end <= now) fail("end", "End time must be in the future.")
      else if (!(end > start)) fail("end", "End time must be after start time.")
    })
}
export type EventFormValues = z.infer<ReturnType<typeof eventFormSchema>>
