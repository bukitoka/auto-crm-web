"use client"

import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { formatDate, isOverdue, personName } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import { cn } from "@/lib/utils"
import type { Task } from "../types"
import { CompleteTaskButton } from "./complete-task-button"
import { TaskPriorityBadge } from "./task-badges"

export function TaskList({
  tasks,
  emptyText = "No tasks.",
  showAssignee = false,
  readOnly = false,
}: {
  tasks: Task[]
  emptyText?: string
  /** Show who the task is assigned to (team-wide lists). */
  showAssignee?: boolean
  /** No complete button (the super admin cannot change tasks). */
  readOnly?: boolean
}) {
  const t = useT()
  if (tasks.length === 0) {
    return <EmptyState compact kind="task" title={emptyText} />
  }

  return (
    <ul className="divide-y">
      {tasks.map((task) => {
        const overdue = task.status !== "done" && isOverdue(task.due_date)
        return (
          <li key={task.id} className="flex items-center gap-3 py-2.5">
            {readOnly ? null : <CompleteTaskButton taskId={task.id} status={task.status} />}
            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  "truncate text-sm font-medium",
                  task.status === "done" && "text-muted-foreground line-through",
                )}
              >
                {task.title}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                <span className={cn(overdue && "font-medium text-destructive")}>
                  {task.due_date
                    ? t("Due {value0}", { value0: formatDate(task.due_date, t.locale) })
                    : t("No due date")}
                </span>
                {showAssignee ? ` · ${task.assignee?.full_name ?? "Unassigned"}` : null}
                {task.contact ? (
                  <>
                    {" · "}
                    <Link href={`/contacts/${task.contact.id}`} className="hover:underline">
                      {personName(task.contact)}
                    </Link>
                  </>
                ) : null}
                {task.deal ? (
                  <>
                    {" · "}
                    <Link href={`/deals/${task.deal.id}`} className="hover:underline">
                      {task.deal.title}
                    </Link>
                  </>
                ) : null}
              </p>
            </div>
            <TaskPriorityBadge priority={task.priority} />
          </li>
        )
      })}
    </ul>
  )
}
