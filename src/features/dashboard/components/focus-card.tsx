"use client"

import { ArrowRight, CalendarDays } from "lucide-react"
import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TaskList } from "@/features/tasks/components/task-list"
import { useT } from "@/lib/i18n/client"
import type { DashboardSummary } from "../types"

export function FocusCard({
  summary,
  oversight,
}: {
  summary: DashboardSummary
  oversight: boolean
}) {
  const t = useT()
  const hasOverdue = summary.overdue_tasks > 0
  const preview = summary.overdue_task_list.slice(0, 3)

  return (
    <Card className="min-w-0 ring-primary/20 dark:ring-foreground/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays aria-hidden className="size-4 text-primary" />
          <h2>{t("Today’s focus")}</h2>
        </CardTitle>
        <CardDescription>
          {oversight ? t("Follow-ups across your team") : t("A quick check on your follow-ups")}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5">
        <dl className="grid grid-cols-3 gap-2">
          <div className="flex flex-col rounded-md bg-red-700 p-3 text-white dark:bg-red-900 dark:text-red-50">
            <dt className="order-last mt-1 text-xs">{t("Overdue")}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{summary.overdue_tasks}</dd>
          </div>
          <div className="flex flex-col rounded-md bg-amber-700 p-3 text-white dark:bg-amber-900 dark:text-amber-50">
            <dt className="order-last mt-1 text-xs">{t("Due today")}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{summary.tasks_due_today}</dd>
          </div>
          <div className="flex flex-col rounded-md bg-sky-700 p-3 text-white dark:bg-sky-900 dark:text-sky-50">
            <dt className="order-last mt-1 text-xs">{t("This week")}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{summary.tasks_due_this_week}</dd>
          </div>
        </dl>
        {hasOverdue ? (
          <div>
            <p className="mb-1 text-xs font-medium text-muted-foreground">
              {t("Start with the oldest follow-ups")}
            </p>
            <TaskList
              tasks={preview}
              showAssignee={oversight}
              readOnly={oversight}
              emptyText={t("Open your tasks to review overdue follow-ups.")}
            />
          </div>
        ) : (
          <EmptyState
            compact
            kind="done"
            title={
              oversight
                ? t("Your team has no overdue tasks.")
                : t("You’re caught up on overdue tasks.")
            }
            description={t("Take a look at what’s coming up and plan your next follow-up.")}
          />
        )}
        <Button variant={hasOverdue ? "default" : "outline"} asChild className="mt-auto w-full">
          <Link href={hasOverdue ? "/tasks?overdue=true" : "/tasks"}>
            {hasOverdue
              ? t("Review overdue tasks")
              : oversight
                ? t("View team tasks")
                : t("Plan my next follow-up")}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}
