import { cn } from '../../lib/utils'

export interface DonutSegment {
  label: string
  value: number
  color: string
}

export function Donut({
  segments,
  total,
  caption = 'tasks',
  className,
}: {
  segments: DonutSegment[]
  total: number
  caption?: string
  className?: string
}) {
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const sum = segments.reduce((accumulator, segment) => accumulator + segment.value, 0)
  let offset = 0

  return (
    <div className={cn('flex items-center gap-6', className)}>
      <div className="relative size-32 shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--tf-surface-3)" strokeWidth="10" />
          {sum > 0 &&
            segments.map((segment) => {
              const length = (segment.value / sum) * circumference
              const element = (
                <circle
                  key={segment.label}
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth="10"
                  strokeLinecap="butt"
                  strokeDasharray={`${Math.max(length - 1.5, 0)} ${circumference}`}
                  strokeDashoffset={-offset}
                />
              )
              offset += length
              return element
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-semibold tabular-nums tracking-tight text-fg">{total}</span>
          <span className="text-[10px] uppercase tracking-wide text-fg-subtle">{caption}</span>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-2.5">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2.5 text-xs">
            <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: segment.color }} aria-hidden />
            <span className="flex-1 truncate text-fg-muted">{segment.label}</span>
            <span className="font-medium tabular-nums text-fg">{segment.value}</span>
            <span className="w-9 text-right tabular-nums text-fg-subtle">
              {sum > 0 ? Math.round((segment.value / sum) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
