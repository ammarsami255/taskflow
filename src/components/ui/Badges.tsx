import { CalendarClock, Flag } from 'lucide-react'
import type { Priority, Project, TaskStatus } from '../../types'
import { PRIORITY_META, PROJECT_COLOR_HEX, STATUS_META } from '../../lib/constants'
import { dueLabel } from '../../lib/date'
import { cn } from '../../lib/utils'

export function StatusBadge({ status, className }: { status: TaskStatus; className?: string }) {
  const meta = STATUS_META[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-[11px] font-medium',
        meta.badge,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', meta.dot)} aria-hidden />
      {meta.label}
    </span>
  )
}

export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  const meta = PRIORITY_META[priority]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium',
        meta.badge,
        className,
      )}
    >
      <Flag className="size-2.5" aria-hidden />
      {meta.label}
    </span>
  )
}

export function ProjectTag({
  project,
  className,
  muted = false,
}: {
  project: Project
  className?: string
  muted?: boolean
}) {
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-1.5 text-xs', muted ? 'text-fg-subtle' : 'text-fg-muted', className)}>
      <span
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: PROJECT_COLOR_HEX[project.color] }}
        aria-hidden
      />
      <span className="truncate">{project.name}</span>
    </span>
  )
}

export function DueBadge({
  date,
  completed,
  className,
}: {
  date: string | null
  completed?: boolean
  className?: string
}) {
  if (!date) return null
  if (completed) {
    return (
      <span className={cn('inline-flex items-center gap-1 text-xs text-fg-subtle', className)}>
        <CalendarClock className="size-3.5" aria-hidden />
        Done
      </span>
    )
  }
  const { label, tone } = dueLabel(date)
  const tones: Record<string, string> = {
    overdue: 'text-danger',
    today: 'text-amber-600 dark:text-amber-400',
    tomorrow: 'text-fg-muted',
    soon: 'text-fg-muted',
    normal: 'text-fg-subtle',
    none: 'text-fg-subtle',
  }
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap text-xs', tones[tone], className)}>
      <CalendarClock className="size-3.5" aria-hidden />
      {label}
    </span>
  )
}
