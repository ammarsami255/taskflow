import { Link } from 'react-router-dom'
import { CheckCircle2, ChevronRight } from 'lucide-react'
import type { DeadlineItem } from '../../lib/selectors'
import { useTaskEditor } from '../tasks/TaskEditor'
import { Card, CardHeader, EmptyState } from '../../components/ui/Card'
import { ProjectTag } from '../../components/ui/Badges'
import { dueLabel, monthLabelShort, parseISODate } from '../../lib/date'
import { cn } from '../../lib/utils'

export function UpcomingDeadlines({ items }: { items: DeadlineItem[] }) {
  const { openEdit } = useTaskEditor()

  return (
    <Card>
      <CardHeader
        title="Upcoming deadlines"
        description="The next tasks on the clock"
        action={
          <Link
            to="/calendar"
            className="inline-flex items-center gap-1 text-xs font-medium text-fg-muted transition-colors hover:text-accent"
          >
            Calendar
            <ChevronRight className="size-3.5" aria-hidden />
          </Link>
        }
      />
      <div className="px-2 pb-2 pt-1">
        {items.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="size-5" aria-hidden />}
            title="No upcoming deadlines"
            description="Tasks with due dates will appear here so nothing slips."
            className="py-8"
          />
        ) : (
          <ul className="divide-y divide-border">
            {items.map(({ task, project }) => {
              const date = parseISODate(task.dueDate as string)
              const { tone, label } = dueLabel(task.dueDate)
              return (
                <li key={task.id}>
                  <button
                    type="button"
                    onClick={() => openEdit(task)}
                    className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-2/70"
                  >
                    <span
                      className={cn(
                        'flex size-9 shrink-0 flex-col items-center justify-center rounded-lg border',
                        tone === 'today'
                          ? 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                          : 'border-border bg-surface-2 text-fg-muted',
                      )}
                    >
                      <span className="text-[8px] font-semibold uppercase leading-none tracking-wide">
                        {monthLabelShort(date.getMonth())}
                      </span>
                      <span className="mt-0.5 text-[13px] font-semibold leading-none tabular-nums">
                        {date.getDate()}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-fg group-hover:text-accent">
                        {task.title}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5">
                        <ProjectTag project={project} className="max-w-32" muted />
                      </span>
                    </span>
                    <span className="shrink-0 text-[11px] font-medium text-fg-subtle">{label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </Card>
  )
}
