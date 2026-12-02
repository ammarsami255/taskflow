import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CircleDot,
  FolderKanban,
  Plus,
  Sparkles,
} from 'lucide-react'
import type { Activity } from '../../types'
import { useStore } from '../../store/AppStore'
import { Card, CardHeader, EmptyState } from '../../components/ui/Card'
import { relativeTime } from '../../lib/date'
import { PROJECT_COLOR_HEX } from '../../lib/constants'
import { cn } from '../../lib/utils'

const activityIcons: Record<Activity['type'], { icon: typeof CheckCircle2; className: string }> = {
  'task-created': { icon: Plus, className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
  'task-updated': { icon: Sparkles, className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  'task-completed': {
    icon: CheckCircle2,
    className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  'task-deleted': { icon: AlertTriangle, className: 'bg-red-500/10 text-red-600 dark:text-red-400' },
  'task-moved': { icon: ArrowRight, className: 'bg-violet-500/10 text-violet-600 dark:text-violet-400' },
  'project-created': { icon: FolderKanban, className: 'bg-accent-soft text-accent' },
  'project-updated': { icon: FolderKanban, className: 'bg-accent-soft text-accent' },
  'project-deleted': { icon: FolderKanban, className: 'bg-red-500/10 text-red-600 dark:text-red-400' },
}

export function ActivityFeed({ activities }: { activities: Activity[] }) {
  const { projects, settings } = useStore()
  const firstName = settings.userName.split(' ')[0] || 'You'

  return (
    <Card>
      <CardHeader title="Recent activity" description="What changed lately" />
      <div className="px-5 pb-5 pt-4">
        {activities.length === 0 ? (
          <EmptyState
            icon={<CircleDot className="size-5" aria-hidden />}
            title="No activity yet"
            description="Task and project updates will show up here."
            className="py-8"
          />
        ) : (
          <ol className="relative space-y-4">
            {activities.map((activity, index) => {
              const meta = activityIcons[activity.type]
              const Icon = meta.icon
              const project = projects.find((item) => item.id === activity.projectId)
              return (
                <li key={activity.id} className="relative flex gap-3">
                  {index < activities.length - 1 && (
                    <span
                      className="absolute left-[13px] top-8 h-[calc(100%-12px)] w-px bg-border"
                      aria-hidden
                    />
                  )}
                  <span
                    className={cn(
                      'relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full',
                      meta.className,
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-xs leading-relaxed text-fg">
                      <span className="font-medium">{firstName}</span>{' '}
                      <span className="text-fg-muted">{activity.message}</span>
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[10px] text-fg-subtle">
                      <span>{relativeTime(activity.at)}</span>
                      {project && (
                        <>
                          <span aria-hidden>·</span>
                          <span className="inline-flex items-center gap-1">
                            <span
                              className="size-1.5 rounded-full"
                              style={{ backgroundColor: PROJECT_COLOR_HEX[project.color] }}
                              aria-hidden
                            />
                            {project.name}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </Card>
  )
}
