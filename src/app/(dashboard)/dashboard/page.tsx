import {
  ArrowUpRight,
  CalendarClock,
  CalendarRange,
  CircleX,
  Grid3x3,
  HandCoins,
  History,
  KanbanSquare,
  ListChecks,
  ListTodo,
  type LucideIcon,
  MessagesSquare,
  Scale,
  Target,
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
import { Delta } from "@/features/dashboard/components/comparison"
import { CountBarChart } from "@/features/dashboard/components/count-bar-chart"
import { DonutChart } from "@/features/dashboard/components/donut-chart"
import { FocusCard } from "@/features/dashboard/components/focus-card"
import { KpiCards } from "@/features/dashboard/components/kpi-cards"
import { PeriodPicker } from "@/features/dashboard/components/period-picker"
import { PipelineChart } from "@/features/dashboard/components/pipeline-chart"
import { PrioritySplit } from "@/features/dashboard/components/priority-split"
import { TargetProgress } from "@/features/dashboard/components/target-progress"
import { TeamLeaderboard } from "@/features/dashboard/components/team-leaderboard"
import {
  ForecastChart,
  GrowthChart,
  OutcomesChart,
  RevenueChart,
} from "@/features/dashboard/components/trend-charts"
import { parsePeriod, todayUtc } from "@/features/dashboard/period"
import { lostReasonLabel } from "@/features/deals/lost-reasons"
import { TaskList } from "@/features/tasks/components/task-list"
import { canViewTeam } from "@/features/users/roles"
import { formatCurrency, formatDateRange } from "@/lib/format"
import { T } from "@/lib/i18n/client"
import { getT } from "@/lib/i18n/server"
import { enumOptions } from "@/lib/options"
import { getParam } from "@/lib/search-params"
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

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const t = await getT()
  const params = await searchParams
  const today = todayUtc()
  const period = parsePeriod(getParam(params, "from"), getParam(params, "to"), today)
  const [user, summary] = await Promise.all([getCurrentUser(), getDashboardSummary(period)])
  const oversight = canViewTeam(user)
  const statusRows = chartRows(
    summary.contacts_by_status.map(({ status, count }) => ({ key: status, count })),
    contactStatusSeries,
  )
  const { previous } = summary
  const earlierActivities = new Map(
    previous.activities_by_type.map(({ type, count }) => [type, count]),
  )
  const activityRows = chartRows(
    summary.activities_by_type.map(({ type, count }) => ({ key: type, count })),
    activitySeries,
  ).map((row, i) => ({
    ...row,
    previous: earlierActivities.get(summary.activities_by_type[i].type) ?? 0,
  }))
  const lostNow = new Map(summary.lost_reasons.map((row) => [row.reason, row.count]))
  const lostBefore = new Map(previous.lost_reasons.map((row) => [row.reason, row.count]))
  const lostRows = [...new Set([...lostNow.keys(), ...lostBefore.keys()])].map((reason) => ({
    name: t(lostReasonLabel(reason)),
    count: lostNow.get(reason) ?? 0,
    previous: lostBefore.get(reason) ?? 0,
  }))
  const sum = (rows: { count: number }[]) => rows.reduce((total, row) => total + row.count, 0)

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
      <section aria-label={t("Business overview")} className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <PeriodPicker value={summary.period.current} today={today} />
          <p className="text-sm text-muted-foreground">
            {t("{current} vs {previous}", {
              current: formatDateRange(summary.period.current, t.locale),
              previous: formatDateRange(summary.period.previous, t.locale),
            })}
          </p>
        </div>
        <KpiCards summary={summary} />
        <p className="text-xs text-muted-foreground">
          {t(
            "Dates are UTC. Open pipeline, stages, statuses, tasks and forecasts always show today and have no comparison.",
          )}
        </p>
      </section>

      {summary.targets.length > 0 ? (
        <DashboardCard
          icon={Target}
          title={t("Monthly target")}
          description={t("Won this month against the target")}
        >
          <TargetProgress targets={summary.targets} />
        </DashboardCard>
      ) : null}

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
              <p className="text-muted-foreground">{t("Average won deal")}</p>
              <p className="font-semibold tabular-nums">
                {summary.average_deal_size === null
                  ? t("No wins in this period")
                  : formatCurrency(summary.average_deal_size)}
              </p>
              <Delta
                current={summary.average_deal_size}
                previous={previous.average_deal_size}
                kind="money"
                className="w-full justify-end"
              />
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
            description={t("Value of deals won in this period")}
          >
            <RevenueChart
              data={summary.trends}
              previous={previous.trends}
              unit={summary.trend_unit}
            />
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
            description={t("Deals closed in this period")}
          >
            <OutcomesChart
              data={summary.trends}
              previous={previous.trends}
              unit={summary.trend_unit}
            />
          </DashboardCard>
          <DashboardCard
            icon={UserPlus}
            title={t("New business")}
            description={t("Contacts and deals added in this period")}
          >
            <GrowthChart
              data={summary.trends}
              previous={previous.trends}
              unit={summary.trend_unit}
            />
          </DashboardCard>
          <DashboardCard
            icon={CircleX}
            title={t("Why deals are lost")}
            description={t("Reasons given for deals lost in this period")}
            className="lg:col-span-2"
          >
            <CountBarChart
              data={lostRows}
              label={t("This period")}
              previousLabel={t("Previous period")}
              color="var(--chart-2)"
              emptyText={t("No deals lost in this period or the one before.")}
            />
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
            description={t("Calls, emails, notes, and meetings in this period")}
          >
            <div className="mb-3">
              <Delta
                label={`${t("Activities")}: ${sum(activityRows)}`}
                current={sum(activityRows)}
                previous={sum(previous.activities_by_type)}
              />
            </div>
            <CountBarChart
              data={activityRows}
              label={t("This period")}
              previousLabel={t("Previous period")}
              emptyText={t("No activity logged in this period or the one before.")}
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
            description={t("Each day of this period")}
          >
            <ActivityHeatmap
              data={summary.activity_by_day}
              previousTotal={sum(previous.activities_by_type)}
            />
          </DashboardCard>
          {oversight ? (
            <DashboardCard
              icon={Trophy}
              title={t("Team performance")}
              description={t("Wins in this period, open pipeline, and outstanding tasks")}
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
