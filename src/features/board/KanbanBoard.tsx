import { useState } from 'react'
import { GripVertical, Plus } from 'lucide-react'
import type { Task, TaskStatus } from '../../types'
import { STATUS_META, STATUS_ORDER } from '../../lib/constants'
import { useStore } from '../../store/AppStore'
import { useToast } from '../../components/ui/Toast'
import { DueBadge, PriorityBadge, ProjectTag } from '../../components/ui/Badges'
import { Button } from '../../components/ui/Button'
import { cn } from '../../lib/utils'
import { useTaskEditor } from '../tasks/TaskEditor'
import { TaskActionsMenu } from '../tasks/TaskActionsMenu'

interface DropTarget {
  status: TaskStatus
  beforeId: string | null
}

export function KanbanBoard({
  tasks,
  projectId,
  showProject = true,
  filtered = false,
}: {
  tasks: Task[]
  projectId?: string
  showProject?: boolean
  filtered?: boolean
}) {
  const { projects, moveTask } = useStore()
  const { toast } = useToast()
  const { openNew, openEdit } = useTaskEditor()
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null)

  const handleDrop = (
    event: React.DragEvent,
    status: TaskStatus,
    beforeId: string | null,
  ) => {
    event.preventDefault()
    event.stopPropagation()
    const id = draggingId ?? event.dataTransfer.getData('text/plain')
    const dragged = tasks.find((task) => task.id === id)
    setDraggingId(null)
    setDropTarget(null)
    if (!dragged) return
    if (dragged.status === status && beforeId === dragged.id) return
    moveTask(id, status, beforeId)
    if (dragged.status !== status) {
      toast({
        title:
          status === 'completed'
            ? 'Task completed'
            : `Moved to ${STATUS_META[status].label}`,
        description: dragged.title,
      })
    }
  }

  return (
    <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-3 sm:-mx-1 sm:px-1 xl:gap-4">
      {STATUS_ORDER.map((status) => {
        const columnTasks = tasks
          .filter((task) => task.status === status)
          .sort((a, b) => a.order - b.order)
        const isOver = dropTarget?.status === status
        const meta = STATUS_META[status]
        return (
          <section
            key={status}
            aria-label={`${meta.label} column`}
            className={cn(
              'flex w-[286px] shrink-0 flex-col rounded-xl border border-border bg-surface-2/50 transition-colors xl:w-auto xl:flex-1',
              isOver && 'border-accent/40 bg-accent-soft/40',
            )}
          >
            <header className="flex items-center gap-2 px-3 py-2.5">
              <span className={cn('size-2 rounded-full', meta.dot)} aria-hidden />
              <h2 className="text-[13px] font-semibold text-fg">{meta.label}</h2>
              <span className="rounded-md bg-surface px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-fg-subtle shadow-xs">
                {columnTasks.length}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                className="ml-auto size-7"
                onClick={() => openNew({ status, projectId })}
                aria-label={`Add task to ${meta.label}`}
              >
                <Plus className="size-4" aria-hidden />
              </Button>
            </header>

            <div
              className="flex min-h-[380px] flex-1 flex-col gap-2 px-2 pb-2"
              onDragOver={(event) => {
                if (!draggingId) return
                event.preventDefault()
                if (dropTarget?.status !== status || dropTarget.beforeId !== null) {
                  setDropTarget({ status, beforeId: null })
                }
              }}
              onDrop={(event) => handleDrop(event, status, null)}
            >
              {columnTasks.map((task) => (
                <div
                  key={task.id}
                  onDragOver={(event) => {
                    if (!draggingId) return
                    event.preventDefault()
                    event.stopPropagation()
                    if (dropTarget?.status !== status || dropTarget.beforeId !== task.id) {
                      setDropTarget({ status, beforeId: task.id })
                    }
                  }}
                  onDrop={(event) => handleDrop(event, status, task.id)}
                >
                  {isOver && dropTarget.beforeId === task.id && (
                    <div className="mb-2 h-0.5 rounded-full bg-accent" aria-hidden />
                  )}
                  <KanbanCard
                    task={task}
                    project={projects.find((project) => project.id === task.projectId)}
                    showProject={showProject}
                    dragging={draggingId === task.id}
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = 'move'
                      event.dataTransfer.setData('text/plain', task.id)
                      setDraggingId(task.id)
                    }}
                    onDragEnd={() => {
                      setDraggingId(null)
                      setDropTarget(null)
                    }}
                    onEdit={() => openEdit(task)}
                  />
                </div>
              ))}

              {isOver && dropTarget.beforeId === null && columnTasks.length > 0 && (
                <div className="h-0.5 rounded-full bg-accent" aria-hidden />
              )}

              {columnTasks.length === 0 ? (
                <button
                  type="button"
                  onClick={() => openNew({ status, projectId })}
                  className={cn(
                    'flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-10 text-center transition-colors',
                    isOver ? 'border-accent/50 bg-accent-soft/50' : 'hover:border-border-strong hover:bg-surface',
                  )}
                >
                  <span className="text-xs font-medium text-fg-muted">
                    {filtered ? 'No matching tasks' : 'No tasks yet'}
                  </span>
                  <span className="text-[11px] text-fg-subtle">
                    {filtered
                      ? 'Adjust your filters to see more'
                      : 'Drop a task here or click to create one'}
                  </span>
                </button>
              ) : (
                <div className="flex flex-1 items-end justify-center pb-1 opacity-0 transition-opacity">
                  <span className="text-[10px] text-fg-subtle">Drop to move here</span>
                </div>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function KanbanCard({
  task,
  project,
  showProject,
  dragging,
  onDragStart,
  onDragEnd,
  onEdit,
}: {
  task: Task
  project: ReturnType<typeof useStore>['projects'][number] | undefined
  showProject: boolean
  dragging: boolean
  onDragStart: (event: React.DragEvent<HTMLElement>) => void
  onDragEnd: () => void
  onEdit: () => void
}) {
  return (
    <article
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onEdit}
      className={cn(
        'group relative cursor-grab rounded-lg border border-border bg-surface p-3 shadow-card transition-all duration-150 hover:border-border-strong hover:shadow-hover active:cursor-grabbing',
        dragging && 'rotate-1 opacity-40',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={task.priority} />
          <GripVertical
            className="size-3.5 text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100"
            aria-hidden
          />
        </div>
        <div onClick={(event) => event.stopPropagation()} className="-mr-1 -mt-1">
          <TaskActionsMenu task={task} onEdit={() => onEdit()} />
        </div>
      </div>
      <h3
        className={cn(
          'mt-2 text-[13px] font-medium leading-snug text-fg',
          task.status === 'completed' && 'text-fg-muted line-through',
        )}
      >
        {task.title}
      </h3>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-fg-muted">{task.description}</p>
      )}
      <div className="mt-3 flex items-center justify-between gap-2">
        {showProject && project ? (
          <ProjectTag project={project} className="max-w-[60%]" />
        ) : (
          <span />
        )}
        <DueBadge date={task.dueDate} completed={task.status === 'completed'} />
      </div>
    </article>
  )
}
