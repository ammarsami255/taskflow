import { useState } from 'react'
import { ArrowRight, Copy, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import type { Task } from '../../types'
import { STATUS_META, STATUS_ORDER } from '../../lib/constants'
import { useStore } from '../../store/AppStore'
import { useToast } from '../../components/ui/Toast'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/Dialog'
import { Menu, type MenuItem } from '../../components/ui/Menu'

export function TaskActionsMenu({
  task,
  onEdit,
  className,
}: {
  task: Task
  onEdit: (task: Task) => void
  className?: string
}) {
  const { updateTask, duplicateTask, deleteTask } = useStore()
  const { toast } = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const items: MenuItem[] = [
    {
      label: 'Edit task',
      icon: <Pencil className="size-3.5" aria-hidden />,
      onSelect: () => onEdit(task),
    },
    {
      label: 'Duplicate',
      icon: <Copy className="size-3.5" aria-hidden />,
      onSelect: () => {
        duplicateTask(task.id)
        toast({ title: 'Task duplicated', description: `${task.title} (copy)` })
      },
    },
    ...STATUS_ORDER.filter((status) => status !== task.status).map((status) => ({
      label: `Move to ${STATUS_META[status].label}`,
      icon: <ArrowRight className="size-3.5" aria-hidden />,
      onSelect: () => {
        updateTask(task.id, { status })
        toast({
          title: status === 'completed' ? 'Task completed' : 'Task moved',
          description: `${task.title} → ${STATUS_META[status].label}`,
        })
      },
    })),
    {
      label: 'Delete task',
      icon: <Trash2 className="size-3.5" aria-hidden />,
      danger: true,
      separator: true,
      onSelect: () => setConfirmDelete(true),
    },
  ]

  return (
    <>
      <Menu
        items={items}
        className={className}
        renderTrigger={(props) => (
          <Button
            {...props}
            variant="ghost"
            size="icon-sm"
            className="size-7 text-fg-subtle opacity-70 transition-opacity hover:text-fg group-hover:opacity-100"
            aria-label={`Actions for ${task.title}`}
          >
            <MoreHorizontal className="size-4" aria-hidden />
          </Button>
        )}
      />
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteTask(task.id)
          toast({ title: 'Task deleted', description: task.title, tone: 'info' })
        }}
        title="Delete this task?"
        description={`"${task.title}" will be removed from every view.`}
      />
    </>
  )
}
