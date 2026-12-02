import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Flame,
  FolderKanban,
  ListChecks,
  Plus,
  TrendingUp,
} from 'lucide-react'
import { useStore } from '../store/AppStore'
import { useTaskEditor } from '../features/tasks/TaskEditor'
import { useProjectEditor } from '../features/projects/ProjectEditor'
import { Card, CardHeader, EmptyState } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { Button } from '../components/ui/Button'
import { AreaChart } from '../components/charts/AreaChart'
import { ActivityFeed } from '../features/dashboard/ActivityFeed'
import { UpcomingDeadlines } from '../features/dashboard/UpcomingDeadlines'
import { ProjectProgressCard } from '../features/dashboard/ProjectProgressCard'
import {
  getActivitySeries,
  getDashboardStats,
  getProjectProgressList,
  getRecentActivity,
  getUpcomingDeadlines,
  isDueToday,
} from '../lib/selectors'
import { formatShortDate, greeting, longToday } from '../lib/date'
import { cn, pluralize } from '../lib/utils'

export function DashboardPage() {
  const { state, tasks, projects, settings } = useStore()
  const { openNew } = useTaskEditor()
  const { openNew: openNewProject } = useProjectEditor()
  const navigate = useNavigate()
  const [range, setRange] = useState<'7' | '14' | '30'>('14')

  const stats = getDashboardStats(state)
  const series = getActivitySeries(tasks, Number(range))
  const dueToday = tasks.filter(isDueToday)
  const upcoming = getUpcomingDeadlines(tasks, projects, 5)
  const projectProgress = [...getProjectProgressList(state)]
    .sort((a, b) => b.stats.total - a.stats.total)
    .slice(0, 5)
  const recentActivity = getRecentActivity(state, 6)
  const firstName = settings.userName.split(' ')[0] || 'there'

  const rangeCompleted = series.reduce((sum, point) => sum + point.completed, 0)
  const rangeAverage = (rangeCompleted / Number(range)).toFixed(1)
  const chartData = series.map((point) => ({
    label: formatShortDate(point.date),
    value: point.completed,
  }))

  let headline = 'Nothing is due today. A good moment to get ahead on the next milestone.'
  if (dueToday.length > 0 && stats.overdueTasks > 0) {
    headline = `You have ${pluralize(dueToday.length, 'task')} due today and ${pluralize(
      stats.overdueTasks,
      'overdue task',
    )} that need attention.`
  } else if (dueToday.length > 0) {
    headline = `You have ${pluralize(
      dueToday.length,
      'task',
    )} due today. A focused block of time should do it.`
  } else if (stats.overdueTasks > 0) {
    headline = `${pluralize(stats.overdueTasks, 'task')} ${
      stats.overdueTasks === 1 ? 'is' : 'are'
    } overdue. Clear those first, then plan the rest of the week.`
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-fg-subtle">{longToday()}</p>
          <h1 className="mt-1 text-[26px] font-semibold leading-tight tracking-[-0.025em] text-fg">
            {greeting()}, {firstName}
          </h1>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-fg-muted">{headline}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            icon={<FolderKanban className="size-4" aria-hidden />}
            onClick={openNewProject}
          >
            New project
          </Button>
          <Button
            variant="primary"
            icon={<Plus className="size-4" aria-hidden />}
            onClick={() => openNew()}
          >
            New task
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active projects"
          value={stats.activeProjects}
          icon={<FolderKanban className="size-4" />}
          tone="accent"
          footer={
            <span>
              {stats.projectsDueThisWeek > 0
                ? `${stats.projectsDueThisWeek} due this week`
                : 'No project deadlines this week'}
            </span>
          }
        />
        <StatCard
          label="Total tasks"
          value={stats.totalTasks}
          icon={<ListChecks className="size-4" />}
          footer={<span>{stats.inProgress} currently in progress</span>}
        />
        <StatCard
          label="Completed"
          value={stats.completedTasks}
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
              <span>vs last week · {stats.completionRate}% done</span>
            </>
          }
        />
        <StatCard
          label="Overdue"
          value={stats.overdueTasks}
          icon={<AlertTriangle className="size-4" />}
          tone={stats.overdueTasks > 0 ? 'danger' : 'neutral'}
          footer={
            stats.overdueTasks > 0 ? (
              <button
                type="button"
                onClick={() => navigate('/tasks?overdue=1')}
                className="inline-flex items-center gap-1 font-medium text-danger hover:underline"
              >
                Review overdue tasks
                <ArrowUpRight className="size-3" aria-hidden />
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="size-3.5" aria-hidden />
                Everything is on track
              </span>
            )
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader
              title="Productivity"
              description="Tasks completed over time"
              action={
                <SegmentedControl
                  ariaLabel="Chart range"
                  value={range}
                  onChange={setRange}
                  options={[
                    { value: '7', label: '7d' },
                    { value: '14', label: '14d' },
                    { value: '30', label: '30d' },
                  ]}
                />
              }
            />
            <div className="px-5 pb-5 pt-4">
              <div className="mb-4 flex flex-wrap items-end gap-x-8 gap-y-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-fg-subtle">
                    Completed
                  </p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-fg">
                    {rangeCompleted}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-fg-subtle">
                    Daily average
                  </p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-fg">
                    {rangeAverage}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-fg-subtle">
                    Current streak
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-2xl font-semibold tabular-nums tracking-tight text-fg">
                    {stats.streak}
                    <Flame
                      className={cn(
                        'size-4',
                        stats.streak > 0 ? 'text-orange-500' : 'text-fg-subtle',
                      )}
                      aria-hidden
                    />
                  </p>
                </div>
              </div>
              {stats.totalTasks === 0 ? (
                <EmptyState
                  icon={<ListChecks className="size-5" aria-hidden />}
                  title="No tasks yet"
                  description="Create your first task to start seeing productivity trends."
                  action={
                    <Button variant="primary" size="sm" onClick={() => openNew()}>
                      Create a task
                    </Button>
                  }
                  className="py-8"
                />
              ) : (
                <AreaChart data={chartData} />
              )}
            </div>
          </Card>

          <ProjectProgressCard items={projectProgress} />
        </div>

        <div className="space-y-4">
          <UpcomingDeadlines items={upcoming} />
          <ActivityFeed activities={recentActivity} />
        </div>
      </div>
    </div>
  )
}
