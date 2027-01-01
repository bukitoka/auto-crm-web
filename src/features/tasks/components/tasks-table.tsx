"use client"

import { Pencil } from "lucide-react"
import Link from "next/link"
import { ConfirmDeleteButton } from "@/components/shared/confirm-delete-button"
import { EmptyState } from "@/components/shared/empty-state"
import { SortableHeader } from "@/components/shared/sortable-header"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate, formatDateTime, isOverdue, personName } from "@/lib/format"
import { useT } from "@/lib/i18n/client"
import { cn } from "@/lib/utils"
import { deleteTask } from "../actions"
import type { Task } from "../types"
import { CompleteTaskButton } from "./complete-task-button"
import { TaskPriorityBadge, TaskStatusBadge } from "./task-badges"
import type { TaskFormOptions } from "./task-form"
import { TaskFormDialog } from "./task-form-dialog"

export function TasksTable({
  tasks,
  options,
  readOnly = false,
}: {
  tasks: Task[]
  options: TaskFormOptions
  readOnly?: boolean
}) {
  const t = useT()
  if (tasks.length === 0) {
    return (
      <EmptyState
        kind="task"
        title={t("No tasks found")}
        description={readOnly ? t("No admin has added tasks yet.") : t("You're all caught up.")}
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            {readOnly ? null : (
              <TableHead className="w-12">
                <span className="sr-only">{t("Complete")}</span>
              </TableHead>
            )}
            <SortableHeader field="title">{t("Task")}</SortableHeader>
            <SortableHeader field="due_date">{t("Due")}</SortableHeader>
            <SortableHeader field="priority" className="hidden sm:table-cell">
              {t("Priority")}
            </SortableHeader>
            <SortableHeader field="status" className="hidden md:table-cell">
              {t("Status")}
            </SortableHeader>
            <TableHead className="hidden lg:table-cell">{t("Assignee")}</TableHead>
            <SortableHeader field="created_at" firstOrder="desc" className="hidden xl:table-cell">
              {t("Added")}
            </SortableHeader>
            {readOnly ? null : (
              <TableHead className="w-24">
                <span className="sr-only">{t("Actions")}</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => {
            const overdue = task.status !== "done" && isOverdue(task.due_date)
            return (
              <TableRow key={task.id}>
                {readOnly ? null : (
                  <TableCell>
                    <CompleteTaskButton taskId={task.id} status={task.status} />
                  </TableCell>
                )}
                <TableCell className="max-w-xs">
                  <p
                    className={cn(
                      "truncate font-medium",
                      task.status === "done" && "text-muted-foreground line-through",
                    )}
                  >
                    {task.title}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {task.contact ? (
                      <Link href={`/contacts/${task.contact.id}`} className="hover:underline">
                        {personName(task.contact)}
                      </Link>
                    ) : null}
                    {task.contact && task.deal ? " · " : null}
                    {task.deal ? (
                      <Link href={`/deals/${task.deal.id}`} className="hover:underline">
                        {task.deal.title}
                      </Link>
                    ) : null}
                  </p>
                </TableCell>
                <TableCell className={cn(overdue && "font-medium text-destructive")}>
                  {formatDate(task.due_date, t.locale)}
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <TaskPriorityBadge priority={task.priority} />
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <TaskStatusBadge status={task.status} />
                </TableCell>
                <TableCell className="hidden text-muted-foreground lg:table-cell">
                  {task.assignee?.full_name ?? t("Not set")}
                </TableCell>
                <TableCell className="hidden text-muted-foreground xl:table-cell">
                  <time
                    dateTime={task.created_at}
                    title={formatDateTime(task.created_at, t.locale)}
                  >
                    {formatDate(task.created_at, t.locale)}
                  </time>
                </TableCell>
                {readOnly ? null : (
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <TaskFormDialog
                        task={task}
                        {...options}
                        trigger={
                          <Button variant="ghost" size="icon-sm" aria-label={t("Edit task")}>
                            <Pencil />
                          </Button>
                        }
                      />
                      <ConfirmDeleteButton
                        title={t('Delete "{title}"?', { title: task.title })}
                        action={deleteTask.bind(null, task.id)}
                      />
                    </div>
                  </TableCell>
                )}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
