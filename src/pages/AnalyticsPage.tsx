import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Flame,
  FolderKanban,
  Target,
  TrendingUp,
} from 'lucide-react'
import { useStore } from '../store/AppStore'
import { useTaskEditor } from '../features/tasks/TaskEditor'
import { PageHeader } from '../components/layout/PageHeader'
import { Card, CardHeader, EmptyState, ProgressBar } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { Button } from '../components/ui/Button'
import { AreaChart } from '../components/charts/AreaChart'
import { BarChart, BarChartLegend } from '../components/charts/BarChart'
import { Donut } from '../components/charts/Donut'
import {
  getActivitySeries,
  getDashboardStats,
  getPriorityBreakdown,
  getProjectStats,
  getStatusBreakdown,
  isOverdue,
} from '../lib/selectors'
import {
  diffDays,
  formatShortDate,
  parseISODate,
  toISODate,
  weekdayShort,
} from '../lib/date'
import { PRIORITY_META, PROJECT_COLOR_HEX, STATUS_META, STATUS_ORDER } from '../lib/constants'
import { cn, pluralize } from '../lib/utils'

const PRIORITY_HEX = {
  urgent: '#ef4444',
  high: '#f97316',
  medium: '#f59e0b',
  low: '#94a3b8',
} as const

export function AnalyticsPage() {
  const { state, tasks, projects } = useStore()
  const { openNew } = useTaskEditor()
  const [range, setRange] = useState<'14' | '30'>('30')

  const stats = getDashboardStats(state)
  const weekly = getActivitySeries(tasks, 7)
  const trend = getActivitySeries(tasks, Number(range))
  const priority = getPriorityBreakdown(tasks)
  const statusBreakdown = getStatusBreakdown(tasks)
  const projectRows = projects
    .map((project) => ({ project, stats: getProjectStats(tasks, project.id) }))
    .sort((a, b) => b.stats.total - a.stats.total)

  const weeklyCompleted = weekly.reduce((sum, point) => sum + point.completed, 0)
  const weeklyCreated = weekly.reduce((sum, point) => sum + point.created, 0)
  const trendCompleted = trend.reduce((sum, point) => sum + point.completed, 0)
  const trendAverage = (trendCompleted / Number(range)).toFixed(1)

  const cycleTimes = tasks
    .filter((task) => task.completedAt)
    .map((task) =>
      Math.max(
        0,
        diffDays(
          toISODate(new Date(task.createdAt)),
          toISODate(new Date(task.completedAt as string)),
        ),
      ),
    )
  const averageCycle =
    cycleTimes.length > 0
      ? (cycleTimes.reduce((sum, value) => sum + value, 0) / cycleTimes.length).toFixed(1)
      : null

  const overdue = tasks.filter(isOverdue)
  const overdueProjects = new Set(overdue.map((task) => task.projectId)).size
  const mostActive = projectRows[0]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Analytics"
        description="A clear read on throughput, completion, and where work is piling up."
      />

      {tasks.length === 0 ? (
        <Card>
          <EmptyState
            icon={<TrendingUp className="size-5" aria-hidden />}
            title="No data to analyze yet"
            description="Create a few tasks and complete them to unlock productivity trends and project insights."
            action={
              <Button variant="primary" onClick={() => openNew()}>
                Create a task
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Completion rate"
              value={`${stats.completionRate}%`}
              icon={<Target className="size-4" />}
              tone="accent"
              footer={
                <span>
                  {stats.completedTasks} of {pluralize(tasks.length, 'task')} complete
                </span>
              }
            />
            <StatCard
              label="Completed this week"
              value={stats.completedThisWeek}
              icon={<CheckCircle2 className="size-4" />}
              tone="success"
              footer={
                <>
                  <TrendingUp className="size-3.5" aria-hidden />
                  <span
                    className={cn(
                      'font-medium',
                      stats.weeklyChange >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-danger',
                    )}
                  >
                    {stats.weeklyChange >= 0 ? '+' : ''}
                    {stats.weeklyChange}%
                  </span>
                  <span>vs previous 7 days</span>
                </>
              }
            />
            <StatCard
              label="Average cycle time"
              value={averageCycle ? `${averageCycle}d` : '—'}
              icon={<Clock3 className="size-4" />}
              footer={<span>From creation to completion</span>}
            />
            <StatCard
              label="Completion streak"
              value={stats.streak}
              icon={<Flame className="size-4" />}
              tone="warning"
              footer={
                <span>
                  {stats.streak > 0
                    ? 'Consecutive days with a completion'
                    : 'Complete a task to start a streak'}
                </span>
              }
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <Card>
                <CardHeader
                  title="Weekly productivity"
                  description="Tasks created and completed over the last 7 days"
                  action={<BarChartLegend />}
                />
                <div className="px-5 pb-5 pt-4">
                  <div className="mb-5 flex flex-wrap gap-x-8 gap-y-3">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-fg-subtle">
                        Completed
                      </p>
                      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-fg">
                        {weeklyCompleted}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-fg-subtle">
                        Created
                      </p>
                      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-fg">
                        {weeklyCreated}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-fg-subtle">
                        Net change
                      </p>
                      <p
                        className={cn(
                          'mt-1 text-2xl font-semibold tabular-nums tracking-tight',
                          weeklyCompleted - weeklyCreated >= 0 ? 'text-fg' : 'text-fg',
                        )}
                      >
                        {weeklyCompleted - weeklyCreated > 0 ? '+' : ''}
                        {weeklyCompleted - weeklyCreated}
                      </p>
                    </div>
                  </div>
                  <BarChart
                    data={weekly.map((point) => ({
                      label: weekdayShort(parseISODate(point.date)),
                      completed: point.completed,
                      created: point.created,
                    }))}
                  />
                </div>
              </Card>

              <Card>
                <CardHeader
                  title="Completion trend"
                  description={`${trendCompleted} tasks completed in the last ${range} days`}
                  action={
                    <SegmentedControl
                      ariaLabel="Trend range"
                      value={range}
                      onChange={setRange}
                      options={[
                        { value: '14', label: '14d' },
                        { value: '30', label: '30d' },
                      ]}
                    />
                  }
                />
                <div className="px-5 pb-5 pt-4">
                  <AreaChart
                    data={trend.map((point) => ({
                      label: formatShortDate(point.date),
                      value: point.completed,
                    }))}
                  />
                  <p className="mt-3 text-[11px] text-fg-subtle">
                    Average of {trendAverage} completed tasks per day over this period.
                  </p>
                </div>
              </Card>

              <Card>
                <CardHeader
                  title="Project progress"
                  description="Completed work as a share of each project"
                />
                <div className="p-2 pt-1">
                  {projectRows.length === 0 ? (
                    <EmptyState
                      icon={<FolderKanban className="size-5" aria-hidden />}
                      title="No projects"
                      description="Create a project to see progress analytics."
                      className="py-8"
                    />
                  ) : (
                    <ul className="divide-y divide-border">
                      {projectRows.map(({ project, stats: projectStats }) => (
                        <li key={project.id}>
                          <Link
                            to={`/projects/${project.id}`}
                            className="block rounded-lg px-3 py-3 transition-colors hover:bg-surface-2/70"
                          >
                            <div className="flex items-center gap-2.5">
                              <span
                                className="size-2 shrink-0 rounded-full"
                                style={{ backgroundColor: PROJECT_COLOR_HEX[project.color] }}
                                aria-hidden
                              />
                              <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-fg">
                                {project.name}
                              </p>
                              {projectStats.overdue > 0 && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-danger">
                                  <AlertTriangle className="size-3" aria-hidden />
                                  {projectStats.overdue}
                                </span>
                              )}
                              <span className="text-[11px] tabular-nums text-fg-subtle">
                                {projectStats.completed}/{projectStats.total}
                              </span>
                              <span className="w-9 text-right text-[11px] font-semibold tabular-nums text-fg">
                                {projectStats.progress}%
                              </span>
                            </div>
                            <ProgressBar
                              value={projectStats.progress}
                              color={PROJECT_COLOR_HEX[project.color]}
                              size="sm"
                              className="mt-2"
                              label={`${project.name} progress`}
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Card>
            </div>

            <div className="space-y-4">
              <Card>
                <CardHeader title="Priority breakdown" description="All tasks by priority" />
                <div className="p-5 pt-4">
                  <Donut
                    total={tasks.length}
                    segments={priority.map((entry) => ({
                      label: PRIORITY_META[entry.priority].label,
                      value: entry.count,
                      color: PRIORITY_HEX[entry.priority],
                    }))}
                  />
                </div>
              </Card>

              <Card>
                <CardHeader title="Status breakdown" description="Where work currently sits" />
                <div className="p-5 pt-4">
                  <div
                    className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-3"
                    role="img"
                    aria-label="Task status distribution"
                  >
                    {statusBreakdown.map((entry) =>
                      entry.count > 0 ? (
                        <div
                          key={entry.status}
                          style={{
                            width: `${(entry.count / tasks.length) * 100}%`,
                            backgroundColor: STATUS_META[entry.status].bar,
                          }}
                          title={`${STATUS_META[entry.status].label}: ${entry.count}`}
                        />
                      ) : null,
                    )}
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {STATUS_ORDER.map((status) => {
                      const entry = statusBreakdown.find((item) => item.status === status)
                      const count = entry?.count ?? 0
                      return (
                        <li key={status} className="flex items-center gap-2.5 text-xs">
                          <span
                            className="size-2 shrink-0 rounded-full"
                            style={{ backgroundColor: STATUS_META[status].bar }}
                            aria-hidden
                          />
                          <span className="flex-1 text-fg-muted">{STATUS_META[status].label}</span>
                          <span className="font-medium tabular-nums text-fg">{count}</span>
                          <span className="w-9 text-right tabular-nums text-fg-subtle">
                            {Math.round((count / tasks.length) * 100)}%
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </Card>

              <Card>
                <CardHeader title="Insights" description="Generated from your workspace" />
                <div className="space-y-3 p-5 pt-4">
                  <Insight
                    icon={<Target className="size-3.5" aria-hidden />}
                    className="bg-accent-soft text-accent"
                    title={`${stats.completionRate}% completion`}
                    text={`${stats.completedTasks} of ${pluralize(tasks.length, 'task')} are done.`}
                  />
                  <Insight
                    icon={<TrendingUp className="size-3.5" aria-hidden />}
                    className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    title={`${weeklyCompleted} completed this week`}
                    text={
                      stats.weeklyChange >= 0
                        ? `${stats.weeklyChange}% more than the previous week.`
                        : `${Math.abs(stats.weeklyChange)}% fewer than the previous week.`
                    }
                  />
                  <Insight
                    icon={<AlertTriangle className="size-3.5" aria-hidden />}
                    className={
                      overdue.length > 0
                        ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    }
                    title={
                      overdue.length > 0
                        ? `${pluralize(overdue.length, 'overdue task')}`
                        : 'No overdue tasks'
                    }
                    text={
                      overdue.length > 0
                        ? `Spread across ${pluralize(overdueProjects, 'project')}.`
                        : 'Everything in the workspace is on schedule.'
                    }
                  />
                  <Insight
                    icon={<FolderKanban className="size-3.5" aria-hidden />}
                    className="bg-violet-500/10 text-violet-600 dark:text-violet-400"
                    title={mostActive ? mostActive.project.name : 'No projects yet'}
                    text={
                      mostActive
                        ? `${pluralize(mostActive.stats.total, 'task')} · ${mostActive.stats.progress}% complete`
                        : 'Create a project to see which one is most active.'
                    }
                  />
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function Insight({
  icon,
  className,
  title,
  text,
}: {
  icon: ReactNode
  className: string
  title: string
  text: string
}) {
  return (
    <div className="flex gap-3">
      <span className={cn('mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg', className)}>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-fg">{title}</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-fg-muted">{text}</p>
      </div>
    </div>
  )
}
