import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { Copy, Trash2 } from 'lucide-react'
import type { Priority, Task, TaskStatus } from '../../types'
import { PRIORITY_META, PRIORITY_ORDER, STATUS_META, STATUS_ORDER } from '../../lib/constants'
import { useStore } from '../../store/AppStore'
import { relativeTime } from '../../lib/date'
import { useToast } from '../../components/ui/Toast'
import { Button } from '../../components/ui/Button'
import { Dialog, ConfirmDialog } from '../../components/ui/Dialog'
import { Field, Input, Select, Textarea } from '../../components/ui/Field'

export interface TaskDefaults {
  projectId?: string
  status?: TaskStatus
  priority?: Priority
  dueDate?: string | null
}

interface TaskEditorContextValue {
  openNew: (defaults?: TaskDefaults) => void
  openEdit: (task: Task) => void
}

const TaskEditorContext = createContext<TaskEditorContextValue | null>(null)

export function TaskEditorProvider({ children }: { children: ReactNode }) {
  const [editor, setEditor] = useState<{ task: Task | null; defaults: TaskDefaults } | null>(null)

  const openNew = useCallback((defaults: TaskDefaults = {}) => {
    setEditor({ task: null, defaults })
  }, [])

  const openEdit = useCallback((task: Task) => {
    setEditor({ task, defaults: {} })
  }, [])

  const close = useCallback(() => setEditor(null), [])

  const value = useMemo(() => ({ openNew, openEdit }), [openNew, openEdit])

  return (
    <TaskEditorContext.Provider value={value}>
      {children}
      {editor && <TaskDialog task={editor.task} defaults={editor.defaults} onClose={close} />}
    </TaskEditorContext.Provider>
  )
}

export function useTaskEditor(): TaskEditorContextValue {
  const context = useContext(TaskEditorContext)
  if (!context) throw new Error('useTaskEditor must be used within a TaskEditorProvider')
  return context
}

function TaskDialog({
  task,
  defaults,
  onClose,
}: {
  task: Task | null
  defaults: TaskDefaults
  onClose: () => void
}) {
  const { projects, addTask, updateTask, deleteTask, duplicateTask } = useStore()
  const { toast } = useToast()
  const isEdit = task !== null

  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [projectId, setProjectId] = useState(
    task?.projectId ?? defaults.projectId ?? projects[0]?.id ?? '',
  )
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? defaults.status ?? 'todo')
  const [priority, setPriority] = useState<Priority>(task?.priority ?? defaults.priority ?? 'medium')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? defaults.dueDate ?? '')
  const [errors, setErrors] = useState<{ title?: string; projectId?: string }>({})
  const [confirmDelete, setConfirmDelete] = useState(false)

  const noProjects = projects.length === 0

  const submit = () => {
    const trimmedTitle = title.trim()
    const nextErrors: typeof errors = {}
    if (!trimmedTitle) nextErrors.title = 'Give the task a clear, specific title.'
    else if (trimmedTitle.length > 120) nextErrors.title = 'Keep the title under 120 characters.'
    if (!projectId) nextErrors.projectId = 'Choose a project for this task.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      title: trimmedTitle,
      description: description.trim(),
      projectId,
      status,
      priority,
      dueDate: dueDate || null,
    }

    if (task) {
      updateTask(task.id, payload)
      toast({ title: 'Task updated', description: trimmedTitle })
    } else {
      addTask(payload)
      toast({ title: 'Task created', description: trimmedTitle })
    }
    onClose()
  }

  return (
    <>
      <Dialog
        open
        onClose={onClose}
        title={isEdit ? 'Edit task' : 'Create a task'}
        description={
          isEdit
            ? 'Update the details, move it along, or adjust the due date.'
            : 'Capture the work now — you can refine the details later.'
        }
        size="lg"
        footer={
          <>
            {isEdit && task && (
              <div className="mr-auto flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Copy className="size-3.5" aria-hidden />}
                  onClick={() => {
                    duplicateTask(task.id)
                    toast({ title: 'Task duplicated', description: `${task.title} (copy)` })
                    onClose()
                  }}
                >
                  Duplicate
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-danger-soft hover:text-danger"
                  icon={<Trash2 className="size-3.5" aria-hidden />}
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete
                </Button>
              </div>
            )}
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} disabled={noProjects}>
              {isEdit ? 'Save changes' : 'Create task'}
            </Button>
          </>
        }
      >
        {noProjects ? (
          <div className="rounded-lg border border-warning/25 bg-warning-soft px-4 py-3 text-[13px] leading-relaxed text-warning">
            You need at least one project before creating tasks. Close this dialog and create a project
            first.
          </div>
        ) : (
          <div className="space-y-4">
            <Field
              label="Title"
              htmlFor="task-title"
              error={errors.title}
              required
              hint={`${title.length}/120 characters`}
            >
              <Input
                id="task-title"
                data-autofocus
                value={title}
                maxLength={140}
                placeholder="e.g. Review the onboarding checklist"
                invalid={Boolean(errors.title)}
                onChange={(event) => {
                  setTitle(event.target.value)
                  if (errors.title) setErrors((current) => ({ ...current, title: undefined }))
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    submit()
                  }
                }}
              />
            </Field>

            <Field
              label="Description"
              htmlFor="task-description"
              hint="Optional context, links, or acceptance notes."
            >
              <Textarea
                id="task-description"
                value={description}
                placeholder="What does done look like?"
                maxLength={600}
                onChange={(event) => setDescription(event.target.value)}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Project" htmlFor="task-project" error={errors.projectId} required>
                <Select
                  id="task-project"
                  value={projectId}
                  invalid={Boolean(errors.projectId)}
                  onChange={(event) => {
                    setProjectId(event.target.value)
                    if (errors.projectId) {
                      setErrors((current) => ({ ...current, projectId: undefined }))
                    }
                  }}
                  options={projects.map((project) => ({ value: project.id, label: project.name }))}
                />
              </Field>
              <Field label="Due date" htmlFor="task-due" hint="Leave empty if there is no deadline.">
                <Input
                  id="task-due"
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                />
              </Field>
              <Field label="Status" htmlFor="task-status">
                <Select
                  id="task-status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as TaskStatus)}
                  options={STATUS_ORDER.map((value) => ({ value, label: STATUS_META[value].label }))}
                />
              </Field>
              <Field label="Priority" htmlFor="task-priority">
                <Select
                  id="task-priority"
                  value={priority}
                  onChange={(event) => setPriority(event.target.value as Priority)}
                  options={PRIORITY_ORDER.map((value) => ({
                    value,
                    label: PRIORITY_META[value].label,
                  }))}
                />
              </Field>
            </div>

            {isEdit && task && (
              <p className="border-t border-border pt-3 text-xs text-fg-subtle">
                Created {relativeTime(task.createdAt)} · Last updated {relativeTime(task.updatedAt)}
              </p>
            )}
          </div>
        )}
      </Dialog>

      {isEdit && task && (
        <ConfirmDialog
          open={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          onConfirm={() => {
            deleteTask(task.id)
            toast({ title: 'Task deleted', description: task.title, tone: 'info' })
            onClose()
          }}
          title="Delete this task?"
          description={`"${task.title}" will be removed from every view.`}
        />
      )}
    </>
  )
}
