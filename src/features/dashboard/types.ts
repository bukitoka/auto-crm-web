import type { Activity, ActivityType } from "@/features/activities/types"
import type { ContactStatus } from "@/features/contacts/types"
import type { LostReason } from "@/features/deals/lost-reasons"
import type { Deal } from "@/features/deals/types"
import type { Task, TaskPriority } from "@/features/tasks/types"
import type { UserRef } from "@/features/users/types"

export type PipelineStageSummary = {
  stage_id: string
  stage_name: string
  deal_count: number
  total_value: number | string
}

export type TeamMemberStats = {
  user: UserRef
  open_deals_value: number
  /** Won in the selected period. */
  won_value: number
  previous_won_value: number
  open_tasks: number
}

/** One day, week or month of a period. */
export type TrendBucket = {
  start: string
  /** Inclusive. */
  end: string
  won_value: number
  deals_won: number
  deals_lost: number
  new_contacts: number
  new_deals: number
}

export type LostReasonCount = { reason: LostReason | null; count: number; total_value: number }

export type SalesTarget = { user: UserRef; target: number; won: number }

export type TrendUnit = "day" | "week" | "month"

export type MonthForecast = { month: string; deal_count: number; total_value: number }

export type DayCount = { day: string; count: number }

export type PriorityCount = { priority: TaskPriority; count: number }

/** "2026-12-17", both ends included. */
export type DateRange = { start: string; end: string }

export type PeriodComparison = { current: DateRange; previous: DateRange }

/** The period figures of the summary for the equally long period before it. */
export type PreviousPeriod = {
  won_value: number
  deals_won: number
  deals_lost: number
  new_leads: number
  win_rate: number | null
  average_deal_size: number | null
  activities_by_type: { type: ActivityType; count: number }[]
  /** Bucket for bucket beside the summary's `trends`. */
  trends: TrendBucket[]
  lost_reasons: LostReasonCount[]
}

/** Period figures cover `period.current` (UTC days); the rest are as of now. */
export type DashboardSummary = {
  period: PeriodComparison
  open_pipeline_value: number | string
  won_value: number | string
  deals_won: number
  deals_lost: number
  /** won / (won + lost) closed in the period, 0–1; null when nothing closed. */
  win_rate: number | null
  /** Mean value of deals won in the period; null when none were won. */
  average_deal_size: number | null
  new_leads: number
  overdue_tasks: number
  tasks_due_today: number
  tasks_due_this_week: number
  pipeline_by_stage: PipelineStageSummary[]
  contacts_by_status: { status: ContactStatus; count: number }[]
  activities_by_type: { type: ActivityType; count: number }[]
  overdue_task_list: Task[]
  deals_closing_soon: Deal[]
  team: TeamMemberStats[]
  recent_activities: Activity[]
  my_tasks: Task[]
  trend_unit: TrendUnit
  /** The period split into days, weeks or months, oldest first. */
  trends: TrendBucket[]
  /** Open deals by expected close month, from this month (6 months). */
  forecast: MonthForecast[]
  /** Every day of the period, oldest first. */
  activity_by_day: DayCount[]
  open_tasks_by_priority: PriorityCount[]
  /** Deals lost in the period, most frequent first. */
  lost_reasons: LostReasonCount[]
  /** This calendar month, for admins who have a target. */
  targets: SalesTarget[]
  previous: PreviousPeriod
}
