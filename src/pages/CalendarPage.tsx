import { useState } from 'react'
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Sparkles,
} from 'lucide-react'
import type { Task } from '../types'
import { useStore } from '../store/AppStore'
import { useToast } from '../components/ui/Toast'
import { useTaskEditor } from '../features/tasks/TaskEditor'
import { PageHeader } from '../components/layout/PageHeader'
import { Card, EmptyState } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { PriorityBadge, ProjectTag } from '../components/ui/Badges'
import { PRIORITY_META } from '../lib/constants'
import {
  formatMonthYear,
  formatShortDate,
  formatWeekdayDate,
  getMonthMatrix,
  parseISODate,
  todayISO,
  toISODate,
} from '../lib/date'
import { PROJECT_COLOR_HEX } from '../lib/constants'
import { cn, pluralize } from '../lib/utils'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function CalendarPage() {
  const { tasks, projects, updateTask } = useStore()
  const { toast } = useToast()
  const { openNew, openEdit } = useTaskEditor()
  const now = new Date()
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() })
  const [selected, setSelected] = useState(todayISO())

  const days = getMonthMatrix(cursor.year, cursor.month)
  const projectById = new Map(projects.map((project) => [project.id, project]))

  const tasksByDate = new Map<string, Task[]>()
  for (const task of tasks) {
    if (!task.dueDate) continue
    const existing = tasksByDate.get(task.dueDate)
    if (existing) existing.push(task)
    else tasksByDate.set(task.dueDate, [task])
  }
  for (const list of tasksByDate.values()) {
    list.sort((a, b) => {
      if (a.status === 'completed' && b.status !== 'completed') return 1
      if (b.status === 'completed' && a.status !== 'completed') return -1
      return PRIORITY_META[b.priority].rank - PRIORITY_META[a.priority].rank
    })
  }

  const monthTasks = tasks.filter(
    (task) => task.dueDate && task.dueDate.startsWith(`${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`),
  )
  const monthCompleted = monthTasks.filter((task) => task.status === 'completed').length
  const busiest = [...tasksByDate.entries()]
    .filter(([date]) => date.startsWith(`${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`))
    .sort((a, b) => b[1].length - a[1].length)[0]
  const selectedTasks = tasksByDate.get(selected) ?? []
  const selectedDate = parseISODate(selected)

  const goToMonth = (offset: number) => {
    const next = new Date(cursor.year, cursor.month + offset, 1)
    setCursor({ year: next.getFullYear(), month: next.getMonth() })
    setSelected(toISODate(next))
  }

  const goToToday = () => {
    const today = new Date()
    setCursor({ year: today.getFullYear(), month: today.getMonth() })
    setSelected(todayISO())
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Calendar"
        description="Every deadline in one view. Select a day to inspect its tasks or plan something new."
        actions={
          <Button
            variant="primary"
            icon={<Plus className="size-4" aria-hidden />}
            onClick={() => openNew({ dueDate: selected })}
          >
            New task
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <Button
            variant="secondary"
            size="icon-sm"
            onClick={() => goToMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </Button>
          <Button
            variant="secondary"
            size="icon-sm"
            onClick={() => goToMonth(1)}
            aria-label="Next month"
          >
            <ChevronRight className="size-4" aria-hidden />
          </Button>
          <h2 className="ml-1.5 min-w-40 text-base font-semibold tracking-[-0.01em] text-fg">
            {formatMonthYear(cursor.year, cursor.month)}
          </h2>
        </div>
        <Button variant="secondary" size="sm" onClick={goToToday}>
          Today
        </Button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="overflow-hidden">
          <div className="grid grid-cols-7 border-b border-border bg-surface-2/60">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[10px] font-semibold uppercase tracking-[0.06em] text-fg-subtle"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-px bg-border">
            {days.map((day) => {
              const dayTasks = tasksByDate.get(day.iso) ?? []
              const isSelected = selected === day.iso
              return (
                <div
                  key={day.iso}
                  className={cn(
                    'min-h-[72px] bg-surface p-1.5 transition-colors sm:min-h-[104px]',
                    !day.inMonth && 'bg-surface-2/40',
                    isSelected && 'bg-accent-soft/50',
                    day.isWeekend && day.inMonth && !isSelected && 'bg-surface-2/20',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setSelected(day.iso)}
                      className={cn(
                        'flex size-6 items-center justify-center rounded-full text-[11px] font-medium tabular-nums transition-colors',
                        day.isToday
                          ? 'bg-accent font-semibold text-accent-fg'
                          : isSelected
                            ? 'text-accent'
                            : day.inMonth
                              ? 'text-fg-muted hover:bg-surface-3 hover:text-fg'
                              : 'text-fg-subtle hover:bg-surface-2',
                      )}
                      aria-label={`Select ${formatWeekdayDate(day.iso)}`}
                      aria-pressed={isSelected}
                    >
                      {day.date.getDate()}
                    </button>
                    {dayTasks.length > 0 && (
                      <span className="text-[9px] font-medium tabular-nums text-fg-subtle">
                        {dayTasks.length}
                      </span>
                    )}
                  </div>

                  <div className="mt-1 hidden space-y-0.5 sm:block">
                    {dayTasks.slice(0, 2).map((task) => {
                      const project = projectById.get(task.projectId)
                      return (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => openEdit(task)}
                          title={task.title}
                          className={cn(
                            'flex w-full items-center gap-1 rounded px-1 py-0.5 text-left text-[10px] leading-tight transition-colors',
                            'bg-surface-2 hover:bg-surface-3',
                            task.status === 'completed' && 'opacity-60',
                          )}
                        >
                          <span
                            className="size-1.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: project
                                ? PROJECT_COLOR_HEX[project.color]
                                : 'var(--tf-fg-subtle)',
                            }}
                            aria-hidden
                          />
                          <span
                            className={cn(
                              'truncate text-fg-muted',
                              task.status === 'completed' && 'line-through',
                            )}
                          >
                            {task.title}
                          </span>
                        </button>
                      )
                    })}
                    {dayTasks.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setSelected(day.iso)}
                        className="px-1 text-[10px] font-medium text-fg-subtle transition-colors hover:text-accent"
                      >
                        +{dayTasks.length - 2} more
                      </button>
                    )}
                  </div>

                  <div className="mt-1.5 flex flex-wrap gap-0.5 sm:hidden">
                    {dayTasks.slice(0, 4).map((task) => {
                      const project = projectById.get(task.projectId)
                      return (
                        <span
                          key={task.id}
                          className="size-1.5 rounded-full"
                          style={{
                            backgroundColor: project
                              ? PROJECT_COLOR_HEX[project.color]
                              : 'var(--tf-fg-subtle)',
                          }}
                          aria-hidden
                        />
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        <div className="space-y-4 lg:sticky lg:top-[72px]">
          <Card>
            <div className="border-b border-border p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                {formatWeekdayDate(selected)}
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold tracking-[-0.01em] text-fg">
                  {formatMonthYear(selectedDate.getFullYear(), selectedDate.getMonth()).split(' ')[0]}{' '}
                  {selectedDate.getDate()}
                </h2>
                <span className="text-[11px] text-fg-subtle">
                  {pluralize(selectedTasks.length, 'task')}
                </span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3 w-full"
                icon={<Plus className="size-3.5" aria-hidden />}
                onClick={() => openNew({ dueDate: selected })}
              >
                Add task for this day
              </Button>
            </div>
            <div className="max-h-[380px] overflow-y-auto p-2">
              {selectedTasks.length === 0 ? (
                <EmptyState
                  icon={<CalendarDays className="size-5" aria-hidden />}
                  title="Nothing due"
                  description="This day is clear. Add a task if you want to plan ahead."
                  className="py-8"
                />
              ) : (
                <ul className="space-y-0.5">
                  {selectedTasks.map((task) => {
                    const project = projectById.get(task.projectId)
                    const completed = task.status === 'completed'
                    return (
                      <li
                        key={task.id}
                        className="flex items-start gap-2 rounded-lg p-2 transition-colors hover:bg-surface-2/70"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            updateTask(task.id, { status: completed ? 'todo' : 'completed' })
                            toast({
                              title: completed ? 'Task reopened' : 'Task completed',
                              description: task.title,
                              tone: completed ? 'info' : 'success',
                            })
                          }}
                          className={cn(
                            'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors',
                            completed
                              ? 'border-emerald-500 bg-emerald-500 text-white'
                              : 'border-border-strong text-transparent hover:border-accent',
                          )}
                          aria-label={completed ? `Reopen ${task.title}` : `Complete ${task.title}`}
                        >
                          <Check className="size-2.5" strokeWidth={3.5} aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(task)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <span
                            className={cn(
                              'block text-xs font-medium leading-snug text-fg',
                              completed && 'text-fg-subtle line-through',
                            )}
                          >
                            {task.title}
                          </span>
                          <span className="mt-1 flex flex-wrap items-center gap-1.5">
                            {project && <ProjectTag project={project} className="max-w-36" />}
                            <PriorityBadge priority={task.priority} />
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="size-3.5 text-accent" aria-hidden />
              <p className="text-xs font-semibold text-fg">Month at a glance</p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <p className="text-lg font-semibold tabular-nums tracking-tight text-fg">
                  {monthTasks.length}
                </p>
                <p className="text-[10px] text-fg-subtle">tasks due</p>
              </div>
              <div>
                <p className="text-lg font-semibold tabular-nums tracking-tight text-fg">
                  {monthCompleted}
                </p>
                <p className="text-[10px] text-fg-subtle">completed</p>
              </div>
            </div>
            <p className="mt-3 border-t border-border pt-3 text-[11px] text-fg-subtle">
              {busiest
                ? `Busiest day: ${formatShortDate(busiest[0])} with ${pluralize(busiest[1].length, 'task')}.`
                : 'No deadlines scheduled this month.'}
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
