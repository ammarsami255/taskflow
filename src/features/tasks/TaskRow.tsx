import { Check } from 'lucide-react'
import type { Task } from '../../types'
import { useStore } from '../../store/AppStore'
import { useToast } from '../../components/ui/Toast'
import { DueBadge, PriorityBadge, ProjectTag, StatusBadge } from '../../components/ui/Badges'
import { cn } from '../../lib/utils'
import { useTaskEditor } from './TaskEditor'
import { TaskActionsMenu } from './TaskActionsMenu'

export function TaskListHeader({ showProject = true }: { showProject?: boolean }) {
  return (
    <div className="flex items-center gap-3 border-b border-border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">
      <span className="w-[18px] shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">Task</span>
      {showProject && <span className="hidden w-36 shrink-0 xl:block">Project</span>}
      <span className="hidden w-20 shrink-0 md:block">Priority</span>
      <span className="hidden w-24 shrink-0 md:block">Status</span>
      <span className="hidden w-24 shrink-0 sm:block">Due</span>
      <span className="w-7 shrink-0" aria-hidden />
    </div>
  )
}

export function TaskRow({ task, showProject = true }: { task: Task; showProject?: boolean }) {
  const { projects, updateTask } = useStore()
  const { toast } = useToast()
  const { openEdit } = useTaskEditor()
  const project = projects.find((item) => item.id === task.projectId)
  const completed = task.status === 'completed'

  const toggleComplete = () => {
    updateTask(task.id, { status: completed ? 'todo' : 'completed' })
    toast({
      title: completed ? 'Task reopened' : 'Task completed',
      description: task.title,
      tone: completed ? 'info' : 'success',
    })
  }

  return (
    <div className="group flex items-center gap-3 border-b border-border px-4 py-2.5 transition-colors last:border-b-0 hover:bg-surface-2/60">
      <button
        type="button"
        onClick={toggleComplete}
        aria-label={completed ? `Reopen ${task.title}` : `Complete ${task.title}`}
        aria-pressed={completed}
        className={cn(
          'flex size-[18px] shrink-0 items-center justify-center rounded-full border transition-all',
          completed
            ? 'border-emerald-500 bg-emerald-500 text-white'
            : 'border-border-strong text-transparent hover:border-accent hover:text-accent/40',
        )}
      >
        <Check className="size-3" strokeWidth={3.5} aria-hidden />
      </button>

      <button
        type="button"
        onClick={() => openEdit(task)}
        className="min-w-0 flex-1 text-left focus-visible:outline-none"
      >
        <span
          className={cn(
            'block truncate text-[13px] font-medium text-fg transition-colors group-hover:text-accent',
            completed && 'text-fg-subtle line-through group-hover:text-fg-subtle',
          )}
        >
          {task.title}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 sm:hidden">
          {project && <ProjectTag project={project} className="max-w-28" />}
          <StatusBadge status={task.status} />
          <DueBadge date={task.dueDate} completed={completed} />
        </span>
      </button>

      {showProject && (
        <span className="hidden w-36 shrink-0 xl:block">
          {project && <ProjectTag project={project} className="max-w-full" />}
        </span>
      )}
      <span className="hidden w-20 shrink-0 md:block">
        <PriorityBadge priority={task.priority} />
      </span>
      <span className="hidden w-24 shrink-0 md:block">
        <StatusBadge status={task.status} />
      </span>
      <span className="hidden w-24 shrink-0 sm:block">
        <DueBadge date={task.dueDate} completed={completed} />
      </span>
      <TaskActionsMenu task={task} onEdit={openEdit} className="w-7 shrink-0" />
    </div>
  )
}
