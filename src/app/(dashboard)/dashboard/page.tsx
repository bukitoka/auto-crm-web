import {
  ArrowUpRight,
  CalendarClock,
  CalendarRange,
  Grid3x3,
  HandCoins,
  History,
  KanbanSquare,
  ListChecks,
  ListTodo,
  type LucideIcon,
  MessagesSquare,
  Scale,
  TrendingUp,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { AiEye } from "@/components/shared/ai-eye"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ActivityList } from "@/features/activities/components/activity-list"
import { getCurrentUser } from "@/features/auth/api"
import { getDashboardSummary } from "@/features/dashboard/api"
import { ActivityHeatmap } from "@/features/dashboard/components/activity-heatmap"
import { ClosingSoonList } from "@/features/dashboard/components/closing-soon-list"
import { CountBarChart } from "@/features/dashboard/components/count-bar-chart"
import { DonutChart } from "@/features/dashboard/components/donut-chart"
import { FocusCard } from "@/features/dashboard/components/focus-card"
import { KpiCards } from "@/features/dashboard/components/kpi-cards"
import { PipelineChart } from "@/features/dashboard/components/pipeline-chart"
import { PrioritySplit } from "@/features/dashboard/components/priority-split"
import { TeamLeaderboard } from "@/features/dashboard/components/team-leaderboard"
import {
  ForecastChart,
  GrowthChart,
  OutcomesChart,
  RevenueChart,
} from "@/features/dashboard/components/trend-charts"
import { TaskList } from "@/features/tasks/components/task-list"
import { canViewTeam } from "@/features/users/roles"
import { formatCurrency } from "@/lib/format"
import { T } from "@/lib/i18n/client"
import { getT } from "@/lib/i18n/server"
import { enumOptions } from "@/lib/options"
import { activitySeries, contactStatusSeries, type SeriesName, series } from "@/lib/series"
import { cn } from "@/lib/utils"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()
  return { title: t("Insights") }
}

function CardHeading({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <CardTitle className="flex items-center gap-2">
      <Icon aria-hidden className="size-4 shrink-0 text-primary" />
      <h2>{children}</h2>
    </CardTitle>
  )
}

function DashboardCard({
  icon,
  title,
  description,
  href,
  linkText = "View all",
  className,
  children,
}: {
  icon: LucideIcon
  title: string
  description: string
  href?: string
  linkText?: string
  className?: string
  children: ReactNode
}) {
  return (
    <Card className={cn("min-w-0", className)}>
      <CardHeader>
        <CardHeading icon={icon}>{title}</CardHeading>
        <CardDescription>{description}</CardDescription>
        {href ? (
          <CardAction>
            <Button variant="ghost" size="sm" asChild>
              <Link href={href}>
                <T>{linkText}</T>
                <ArrowUpRight aria-hidden className="size-3.5" />
              </Link>
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function chartRows<Key extends string>(
  rows: { key: Key; count: number }[],
  colors: Record<Key, SeriesName>,
) {
  const labels = enumOptions(rows.map((row) => row.key))
  return rows.map((row, i) => ({
    name: labels[i].label,
    count: row.count,
    fill: series[colors[row.key]].color,
  }))
}

export default async function DashboardPage() {
  const t = await getT()
  const [user, summary] = await Promise.all([getCurrentUser(), getDashboardSummary()])
  const oversight = canViewTeam(user)
  const statusRows = chartRows(
    summary.contacts_by_status.map(({ status, count }) => ({ key: status, count })),
    contactStatusSeries,
  )
  const activityRows = chartRows(
    summary.activities_last_30_days.map(({ type, count }) => ({ key: type, count })),
    activitySeries,
  )

  return (
    <div className="insights flex min-w-0 flex-col gap-6">
      <PageHeader
        art="workspace"
        colorful
        title={oversight ? t("Team overview") : t("Your workspace")}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/deals">{t("View deals")}</Link>
            </Button>
            <Button asChild>
              <Link href="/assistant">
                <AiEye state="watch" /> {t("Help me prioritize")}
              </Link>
            </Button>
          </>
        }
      />
      <section aria-label={t("Business overview")}>
        <KpiCards summary={summary} />
      </section>

      <div className="dashboard-enter grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Card className="min-w-0">
          <CardHeader>
            <CardHeading icon={KanbanSquare}>{t("Your pipeline")}</CardHeading>
            <CardDescription>{t("Where deal value sits across your stages")}</CardDescription>
            <CardAction>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/deals">
                  {t("Open board")}
                  <ArrowUpRight aria-hidden className="size-3.5" />
                </Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-4">
            {summary.pipeline_by_stage.length > 0 ? (
              <PipelineChart data={summary.pipeline_by_stage} />
            ) : (
              <div className="flex min-h-64 flex-1 flex-col items-center justify-center gap-3 rounded-md border border-dashed px-6 text-center">
                <HandCoins aria-hidden className="size-8 text-muted-foreground" />
                <p className="font-medium">{t("Your next deal starts here.")}</p>
                <p className="max-w-xs text-sm text-muted-foreground">
                  {t("Add a deal to see your pipeline take shape, stage by stage.")}
                </p>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/deals">{t("Open the deals board")}</Link>
                </Button>
              </div>
            )}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm">
              <p className="text-muted-foreground">
                {t("Average won deal")} <span className="text-xs">{t("· Last 90 days")}</span>
              </p>
              <p className="font-semibold tabular-nums">
                {summary.average_deal_size === null
                  ? t("No wins in the last 90 days")
                  : formatCurrency(summary.average_deal_size)}
              </p>
            </div>
          </CardContent>
        </Card>
        <FocusCard summary={summary} oversight={oversight} />
      </div>

      <div className="dashboard-enter grid items-start gap-5 lg:grid-cols-2">
        <DashboardCard
          icon={CalendarClock}
          title={t("Closing soon")}
          description={t("Deals expected to close in the next 30 days")}
          href="/deals?view=table"
          linkText={t("View deals")}
        >
          <ClosingSoonList deals={summary.deals_closing_soon} />
        </DashboardCard>
        <DashboardCard
          icon={History}
          title={t("Recent activity")}
          description={t("The 5 most recent conversations and updates")}
        >
          <ScrollArea
            className="max-h-72"
            viewportProps={{
              // A scrollable region needs keyboard focus.
              tabIndex: 0,
              role: "region",
              "aria-label": "Recent activity updates",
            }}
          >
            <div className="p-1">
              <ActivityList activities={summary.recent_activities.slice(0, 5)} showLinks compact />
            </div>
          </ScrollArea>
        </DashboardCard>
      </div>

      <section aria-labelledby="insights-trends" className="space-y-4">
        <h2 id="insights-trends" className="font-heading text-lg font-semibold">
          {t("Trends and forecast")}
        </h2>
        <div className="grid gap-5 lg:grid-cols-2">
          <DashboardCard
            icon={TrendingUp}
            title={t("Revenue won")}
            description={t("Value of deals won, last 6 months")}
          >
            <RevenueChart data={summary.monthly_trends} />
          </DashboardCard>
          <DashboardCard
            icon={CalendarRange}
            title={t("Expected to close")}
            description={t("Open deal value by expected close month")}
          >
            <ForecastChart data={summary.forecast} />
          </DashboardCard>
          <DashboardCard
            icon={Scale}
            title={t("Won and lost")}
            description={t("Deals closed each month")}
          >
            <OutcomesChart data={summary.monthly_trends} />
          </DashboardCard>
          <DashboardCard
            icon={UserPlus}
            title={t("New business")}
            description={t("Contacts and deals added each month")}
          >
            <GrowthChart data={summary.monthly_trends} />
          </DashboardCard>
        </div>
      </section>

      <section aria-labelledby="insights-details" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="insights-details" className="font-heading text-lg font-semibold">
            {t("Contacts and activity")}
          </h2>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <DashboardCard
            icon={Users}
            title={t("Contacts by status")}
            description={t("How your relationships are progressing")}
          >
            <DonutChart
              data={statusRows}
              label={t("Contacts")}
              emptyText={t("No contacts yet. Add a contact to start seeing your funnel.")}
            />
          </DashboardCard>
          <DashboardCard
            icon={MessagesSquare}
            title={t("Activity mix")}
            description={t("Calls, emails, notes, and meetings over the last 30 days")}
          >
            <CountBarChart
              data={activityRows}
              label={t("Activities")}
              emptyText={t("No activity logged in the last 30 days.")}
            />
          </DashboardCard>
          <DashboardCard
            icon={ListTodo}
            title={t("Open tasks by priority")}
            description={t("What is still on the list")}
          >
            <PrioritySplit data={summary.open_tasks_by_priority} />
          </DashboardCard>
          <DashboardCard
            icon={Grid3x3}
            title={t("Activity by day")}
            description={t("The last 12 weeks")}
          >
            <ActivityHeatmap data={summary.activity_by_day} />
          </DashboardCard>
          {oversight ? (
            <DashboardCard
              icon={Trophy}
              title={t("Team performance")}
              description={t("Wins this month, open pipeline, and outstanding tasks")}
              className="lg:col-span-2"
            >
              <TeamLeaderboard team={summary.team} />
            </DashboardCard>
          ) : (
            <DashboardCard
              icon={ListChecks}
              title={t("Your upcoming tasks")}
              description={t("Keep your next follow-ups on track")}
              href="/tasks"
              linkText={t("View tasks")}
              className="lg:col-span-2"
            >
              <TaskList
                tasks={summary.my_tasks}
                emptyText={t("Nothing lined up yet. Plan a follow-up from your tasks page.")}
              />
            </DashboardCard>
          )}
        </div>
      </section>
    </div>
  )
}
