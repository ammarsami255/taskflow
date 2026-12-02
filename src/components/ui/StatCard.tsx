import type { ReactNode } from 'react'
import { Card } from './Card'
import { cn } from '../../lib/utils'

const tones = {
  accent: 'border-accent/15 bg-accent-soft text-accent',
  success: 'border-emerald-500/15 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  warning: 'border-amber-500/15 bg-amber-500/10 text-amber-600 dark:text-amber-400',
  danger: 'border-red-500/15 bg-red-500/10 text-red-600 dark:text-red-400',
  neutral: 'border-border bg-surface-2 text-fg-muted',
} as const

export function StatCard({
  label,
  value,
  icon,
  footer,
  tone = 'neutral',
}: {
  label: string
  value: ReactNode
  icon: ReactNode
  footer?: ReactNode
  tone?: keyof typeof tones
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-fg-muted">{label}</p>
          <p className="mt-1.5 text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-fg">
            {value}
          </p>
        </div>
        <span
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-lg border',
            tones[tone],
          )}
          aria-hidden
        >
          {icon}
        </span>
      </div>
      {footer && (
        <div className="mt-3 flex min-h-4 items-center gap-1.5 text-[11px] text-fg-subtle">
          {footer}
        </div>
      )}
    </Card>
  )
}
