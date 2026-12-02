import { cn } from '../../lib/utils'

export interface BarGroup {
  label: string
  completed: number
  created: number
}

export function BarChart({ data, className }: { data: BarGroup[]; className?: string }) {
  const max = Math.max(...data.flatMap((group) => [group.completed, group.created]), 1)
  return (
    <div className={cn('w-full', className)}>
      <div className="relative flex h-40 items-end gap-2 sm:gap-3">
        {[0.25, 0.5, 0.75, 1].map((fraction) => (
          <div
            key={fraction}
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-border"
            style={{ bottom: `${fraction * 100}%` }}
            aria-hidden
          />
        ))}
        {data.map((group) => (
          <div key={group.label} className="group relative flex h-full flex-1 items-end justify-center gap-1">
            <div className="flex h-full w-full items-end justify-center gap-1">
              <div
                className="w-[38%] max-w-3.5 rounded-t-[3px] bg-accent/85 transition-all duration-300 group-hover:bg-accent"
                style={{ height: `${Math.max((group.completed / max) * 100, group.completed > 0 ? 3 : 0)}%` }}
                title={`${group.label}: ${group.completed} completed`}
              />
              <div
                className="w-[38%] max-w-3.5 rounded-t-[3px] bg-surface-3 transition-all duration-300 group-hover:bg-border-strong"
                style={{ height: `${Math.max((group.created / max) * 100, group.created > 0 ? 3 : 0)}%` }}
                title={`${group.label}: ${group.created} created`}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3">
        {data.map((group) => (
          <span key={group.label} className="flex-1 text-center text-[10px] text-fg-subtle">
            {group.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export function BarChartLegend() {
  return (
    <div className="flex items-center gap-4 text-[11px] text-fg-muted">
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-[2px] bg-accent" aria-hidden />
        Completed
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-[2px] bg-surface-3" aria-hidden />
        Created
      </span>
    </div>
  )
}
