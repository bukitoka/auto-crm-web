import { z } from "zod"
import { emptyToNull } from "@/lib/form"
import { toDateInput } from "@/lib/format"
import { freeText, label, text } from "@/lib/validation"
import { TASK_PRIORITIES, TASK_STATUSES, type Task, type TaskPayload } from "./types"

export const taskFormSchema = z.object({
  title: text(label, 200, "Title is required"),
  description: text(freeText, 10_000),
  due_date: z.string(),
  priority: z.enum(TASK_PRIORITIES),
  status: z.enum(TASK_STATUSES),
  contact_id: z.string(),
  deal_id: z.string(),
})
export type TaskFormValues = z.infer<typeof taskFormSchema>

export function emptyTaskForm(link: { contactId?: string; dealId?: string } = {}): TaskFormValues {
  return {
    title: "",
    description: "",
    due_date: "",
    priority: "medium",
    status: "todo",
    contact_id: link.contactId ?? "",
    deal_id: link.dealId ?? "",
  }
}

export function taskToForm(task: Task): TaskFormValues {
  return {
    title: task.title,
    description: task.description ?? "",
    due_date: toDateInput(task.due_date),
    priority: task.priority,
    status: task.status,
    contact_id: task.contact_id ?? "",
    deal_id: task.deal_id ?? "",
  }
}

export function toTaskPayload(values: TaskFormValues): TaskPayload {
  return emptyToNull(values) as TaskPayload
}
