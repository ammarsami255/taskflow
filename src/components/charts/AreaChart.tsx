import { useId } from 'react'
import { cn } from '../../lib/utils'

export interface AreaPoint {
  label: string
  value: number
}

function smoothPath(points: [number, number][]): string {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${points[0][0]} ${points[0][1]}`
  let path = `M ${points[0][0]} ${points[0][1]}`
  for (let index = 0; index < points.length - 1; index += 1) {
    const current = points[index]
    const next = points[index + 1]
    const previous = points[index - 1] ?? current
    const after = points[index + 2] ?? next
    const tension = 0.18
    const control1X = current[0] + (next[0] - previous[0]) * tension
    const control1Y = current[1] + (next[1] - previous[1]) * tension
    const control2X = next[0] - (after[0] - current[0]) * tension
    const control2Y = next[1] - (after[1] - current[1]) * tension
    path += ` C ${control1X} ${control1Y}, ${control2X} ${control2Y}, ${next[0]} ${next[1]}`
  }
  return path
}

export function AreaChart({
  data,
  height = 176,
  color = 'var(--tf-chart-line)',
  className,
  valueLabel = 'completed',
}: {
  data: AreaPoint[]
  height?: number
  color?: string
  className?: string
  valueLabel?: string
}) {
  const gradientId = useId().replace(/:/g, '')
  const width = 640
  const padding = { top: 12, right: 4, bottom: 8, left: 4 }
  const max = Math.max(...data.map((point) => point.value), 1)
  const plotWidth = width - padding.left - padding.right
  const plotHeight = height - padding.top - padding.bottom
  const step = data.length > 1 ? plotWidth / (data.length - 1) : 0

  const points = data.map<[number, number]>((point, index) => [
    padding.left + index * step,
    padding.top + (1 - point.value / max) * plotHeight,
  ])
  const line = smoothPath(points)
  const area =
    points.length > 0
      ? `${line} L ${points[points.length - 1][0]} ${height - padding.bottom} L ${points[0][0]} ${height - padding.bottom} Z`
      : ''
  const last = points[points.length - 1]
  const labelStep = Math.max(1, Math.ceil(data.length / 7))

  return (
    <div className={cn('w-full', className)}>
      <div className="relative" style={{ height }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          aria-hidden
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={color} stopOpacity="0.01" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75, 1].map((fraction) => (
            <line
              key={fraction}
              x1={0}
              x2={width}
              y1={padding.top + plotHeight * fraction}
              y2={padding.top + plotHeight * fraction}
              stroke="var(--tf-chart-grid)"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <path d={area} fill={`url(#${gradientId})`} />
          <path
            d={line}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {last && (
          <span
            className="pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface shadow-xs"
            style={{
              left: `${(last[0] / width) * 100}%`,
              top: `${last[1]}px`,
              backgroundColor: color,
            }}
          />
        )}
      </div>
      <div className="mt-2 flex justify-between gap-1">
        {data.map((point, index) => {
          const showLabel =
            index === 0 || index === data.length - 1 || index % labelStep === 0
          return (
            <span
              key={`${point.label}-${index}`}
              className={cn(
                'whitespace-nowrap text-[10px] tabular-nums text-fg-subtle',
                index === data.length - 1 && 'font-medium text-fg-muted',
                !showLabel && 'invisible',
              )}
              title={`${point.label}: ${point.value} ${valueLabel}`}
              aria-hidden={!showLabel}
            >
              {point.label}
            </span>
          )
        })}
      </div>
    </div>
  )
}
