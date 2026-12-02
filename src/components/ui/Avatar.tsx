import { cn, initials } from '../../lib/utils'

const sizes = {
  xs: 'size-6 text-[10px]',
  sm: 'size-7 text-[11px]',
  md: 'size-9 text-xs',
  lg: 'size-12 text-sm',
  xl: 'size-16 text-lg',
} as const

export function Avatar({
  name,
  size = 'md',
  className,
}: {
  name: string
  size?: keyof typeof sizes
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-accent font-semibold uppercase tracking-wide text-accent-fg ring-2 ring-surface',
        sizes[size],
        className,
      )}
      aria-hidden
      title={name}
    >
      {initials(name) || '?'}
    </span>
  )
}
